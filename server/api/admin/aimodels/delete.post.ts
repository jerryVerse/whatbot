import { useChatDb } from '../../../utils/chatdb';

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { mdno } = body;

    if (!mdno) {
        throw createError({
            statusCode: 400,
            message: 'Model No (mdno) is required'
        });
    }

    const db = useChatDb();

    try {
        await db.execute('DELETE FROM aimodel WHERE mdno = ?', [mdno]);
        return { success: true };
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            message: 'Failed to delete AI model: ' + error.message
        });
    }
});
