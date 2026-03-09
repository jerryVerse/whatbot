import { useChatDb } from '../../../utils/chatdb';

export default defineEventHandler(async (event) => {
    const db = useChatDb();

    try {
        const [rows] = await db.query('SELECT * FROM chatbotcfg ORDER BY BotNo DESC');
        return rows;
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            message: 'Failed to fetch configs: ' + error.message
        });
    }
});
