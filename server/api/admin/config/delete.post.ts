import { useChatDb } from '../../../utils/chatdb';

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { botno } = body;

    if (!botno) {
        throw createError({
            statusCode: 400,
            message: 'Bot No (botno) is required'
        });
    }

    const db = useChatDb();

    try {
        await db.execute('DELETE FROM chatbotcfg WHERE BotNo = ?', [botno]);
        return { success: true };
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            message: 'Failed to delete config: ' + error.message
        });
    }
});
