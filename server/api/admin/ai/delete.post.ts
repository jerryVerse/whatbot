import { useChatDb } from '../../../utils/chatdb';

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { aino } = body;

    if (!aino) {
        throw createError({
            statusCode: 400,
            message: 'AI No (aino) is required'
        });
    }

    const db = useChatDb();

    try {
        await db.execute('DELETE FROM aimst WHERE aino = ?', [aino]);
        return { success: true };
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            message: 'Failed to delete AI tool: ' + error.message
        });
    }
});
