import { useChatDb } from '../../../utils/chatdb';

export default defineEventHandler(async (event) => {
    const db = useChatDb();

    try {
        const [rows] = await db.query(`
            SELECT m.*, a.ainame 
            FROM aimodel m 
            LEFT JOIN aimst a ON m.aino = a.aino 
            ORDER BY m.cdt DESC
        `);
        return rows;
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            message: 'Failed to fetch AI models: ' + error.message
        });
    }
});
