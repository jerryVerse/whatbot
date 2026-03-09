import { useChatDb } from "../../utils/chatdb";
import { getUserFromEvent } from "../../utils/auth";

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const msgbr = query.msgbr ? Number(query.msgbr) : null;

    if (!msgbr) {
        throw createError({
            statusCode: 400,
            message: 'msgbr parameter is required'
        });
    }

    const db = useChatDb();

    try {
        await db.execute('DELETE FROM msgmst WHERE msgbr = ?', [msgbr]);
        return { success: true };
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            message: 'Failed to delete conversation: ' + error.message
        });
    }
});
