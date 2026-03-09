
import { useChatDb } from '../utils/chatdb';

export default defineEventHandler(async (event) => {
    const db = useChatDb();
    try {
        const [rows] = await db.query('DESCRIBE chatbotcfg');
        return rows;
    } catch (error: any) {
        return { error: error.message };
    }
});
