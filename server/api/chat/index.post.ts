import { getAIModel } from "../../utils/aiService";
import { useChatDb } from "../../utils/chatdb";
import { useSvcDb } from "../../utils/svcdb";
import { getUserFromEvent } from "../../utils/auth";
import { searchAllCollections } from "../../utils/ragService";
import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { getUserInfoTool, getOrderInfoTool } from "../../utils/dbTools";
import { DynamicTool } from "@langchain/core/tools";

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { message, topicId, modelId } = body;

    // JWT 토큰에서 사용자 정보 추출
    const user = getUserFromEvent(event);
    const userId = user?.staffno || null;

    const db = useChatDb();
    const svcDb = useSvcDb();

    // 1. Get User Context (DeptNo)
    let userDept = null;
    if (userId) {
        try {
            const [rows]: any = await svcDb.query("SELECT deptno FROM staffmst WHERE staffno = ?", [userId]);
            if (rows.length > 0) userDept = rows[0].deptno;
        } catch (e) {
            console.error("Failed to fetch user dept:", e);
        }
    }

    // 2. Prepare Tools
    // We pass userDept to ragTool implicitly via a factory or just assume global search for now if dynamic tool creation is tricky in this scope without a factory.
    // In dbTools/ragService we defined singletons/exports. 
    // To support per-request context like deptNo in RAG, we should ideally recreate the tool or pass context.
    // My previous ragService.ts had `getRagContext(query, deptNo)`.
    // The exported `getRagTool` in `ragService.ts` called `getRagContext(query)`.
    // I should create a specific tool instance here to pass `userDept`.


    const ragTool = new DynamicTool({
        name: "search_knowledge_base",
        description: "회사 업무 지침, 시스템 매뉴얼, 정책 등 내부 지식을 검색합니다. 사용자 질문과 관련된 내용이 있을 수 있으면 반드시 이 도구를 사용하세요. Input should be the search query.",
        func: async (query: string) => {
            const context = await searchAllCollections(query, userDept);
            return context || "No relevant information found in the knowledge base.";
        }
    });

    const tools = [getUserInfoTool, getOrderInfoTool, ragTool];

    // 3. Get Chat Model & Bind Tools
    const chatModel = await getAIModel(modelId);

    // Check if model supports tools (OpenAI, Anthropic, Gemini usually do via .bindTools)
    // If not, we might need a standard ReAct agent, but let's assume modern tool calling.
    // We need to check if the model support bindTools. Recent LangChain models do.
    const modelWithTools = chatModel.bindTools(tools);

    // 4. Load History (if topicId exists)
    let history: any[] = [];
    let currentTopicId = topicId;

    if (!currentTopicId) {
        const [rows]: any = await db.query("SELECT MAX(msgbr) as maxbr FROM msgmst");
        currentTopicId = (rows[0]?.maxbr || 0) + 1;
    } else {
        const [rows]: any = await db.query(
            "SELECT msg, roll FROM msgmst WHERE msgbr = ? ORDER BY msgno ASC",
            [currentTopicId]
        );
        history = rows.map((r: any) => {
            if (r.roll === 'user') return new HumanMessage(r.msg);
            return new AIMessage(r.msg);
        });
    }

    // 5. Run Agent/Chain
    const messages = [
        new SystemMessage("You are a helpful assistant for the company. Use the provided tools to answer questions about users, orders, or company policies."),
        ...history,
        new HumanMessage(message)
    ];

    let responseMessage;
    let finalResponseText = "";

    // Initial Call
    const aiMsg = await modelWithTools.invoke(messages);
    // @ts-ignore
    messages.push(aiMsg);
    responseMessage = aiMsg;

    // Handle Tool Calls (Simple Loop)
    // We allow up to 3 turns
    let toolTurns = 0;
    while (responseMessage.tool_calls && responseMessage.tool_calls.length > 0 && toolTurns < 3) {
        toolTurns++;
        for (const toolCall of responseMessage.tool_calls) {
            const selectedTool = tools.find(t => t.name === toolCall.name);
            if (selectedTool) {
                console.log(`Calling tool: ${toolCall.name}`);
                const toolResult = await selectedTool.invoke(toolCall.args);
                const toolMsg = {
                    type: "tool",
                    content: toolResult,
                    name: toolCall.name,
                    tool_call_id: toolCall.id,
                };
                // @ts-ignore
                messages.push(toolMsg);
            }
        }
        // Call model again with tool outputs
        const finalAiMsg = await modelWithTools.invoke(messages);
        responseMessage = finalAiMsg;
        // @ts-ignore
        messages.push(finalAiMsg);
    }

    finalResponseText = responseMessage.content.toString();


    // 6. Save to DB
    // Save User Message
    await db.query(
        "INSERT INTO msgmst (mdno, staffno, msgbr, msg, roll) VALUES (?, ?, ?, ?, ?)",
        [modelId || null, userId || null, currentTopicId, message, 'user']
    );

    // Save AI Message
    await db.query(
        "INSERT INTO msgmst (mdno, staffno, msgbr, msg, roll) VALUES (?, ?, ?, ?, ?)",
        [modelId || null, userId || null, currentTopicId, finalResponseText, 'assistant']
    );

    // Get model name for response
    let modelName = '';
    if (modelId) {
        const [mdRows]: any = await db.query('SELECT mdname FROM aimodel WHERE mdno = ?', [modelId]);
        if (mdRows.length > 0) modelName = mdRows[0].mdname;
    }

    return {
        response: finalResponseText,
        topicId: currentTopicId,
        modelName,
    };
});
