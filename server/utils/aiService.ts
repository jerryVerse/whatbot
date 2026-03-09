import { ChatOpenAI } from "@langchain/openai";
import { ChatAnthropic } from "@langchain/anthropic";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { useChatDb } from "./chatdb";

export const getAIModel = async (modelId?: number) => {
    const db = useChatDb();
    let query = `
        SELECT m.*, a.ainame as provider, a.tmpt, a.topk, a.topp
        FROM aimodel m
        LEFT JOIN aimst a ON m.aino = a.aino
        WHERE m.useyn = 'Y'
    `;

    const params = [];
    if (modelId) {
        query += " AND m.mdno = ?";
        params.push(modelId);
    } else {
        query += " ORDER BY m.cdt DESC LIMIT 1";
    }

    const [rows]: any = await db.query(query, params);
    const modelConfig = rows[0];

    if (!modelConfig) {
        throw new Error("No active AI model found.");
    }

    const temperature = modelConfig.tmpt ? parseFloat(modelConfig.tmpt) : 0.7;
    const modelName = modelConfig.mdname;
    const apiKey = modelConfig.apikey || process.env[modelConfig.provider.toUpperCase() + "_API_KEY"];

    switch (modelConfig.provider.toLowerCase()) {
        case 'chatgpt':
            console.log("openai");
            return new ChatOpenAI({
                modelName: modelName,
                temperature: temperature,
                openAIApiKey: apiKey,
            });
        case 'claude':
            console.log("claude");
        case 'anthropic':
            console.log("anthropic");
            return new ChatAnthropic({
                modelName: modelName,
                temperature: temperature,
                anthropicApiKey: apiKey,
            });
        case 'gemini':
            console.log("gemini");
            return new ChatGoogleGenerativeAI({
                model: modelName,
                temperature: temperature,
                apiKey: apiKey,
            });
        default:
            // Fallback or Error
            throw new Error(`Unsupported AI provider: ${modelConfig.provider}`);
    }
};
