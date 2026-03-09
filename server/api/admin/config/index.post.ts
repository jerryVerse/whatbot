import { useChatDb } from '../../../utils/chatdb';

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { botno, name, useyn } = body;

    if (!name) {
        throw createError({
            statusCode: 400,
            message: 'Key and Value are required'
        });
    }

    const db = useChatDb();

    try {
        // Upsert logic: Insert or Update if key exists
        if (botno) {
            // Update existing
            await db.execute(
                `UPDATE chatbotcfg SET name = ?, useyn = ?, cdt = NOW() WHERE BotNo = ?`,
                [name, useyn, botno]
            );
        } else {
            // Insert new
            // Get Max BotNo
            const [rows]: any = await db.query('SELECT MAX(BotNo) as maxBotNo FROM chatbotcfg');
            const nextBotNo = (rows[0]?.maxBotNo || 0) + 1;

            await db.execute(
                `INSERT INTO chatbotcfg (BotNo, name, useyn, cdt) VALUES (?, ?, ?, NOW())`,
                [nextBotNo, name, useyn]
            );
        }

        return { success: true };
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            message: 'Failed to save config: ' + error.message
        });
    }
});
