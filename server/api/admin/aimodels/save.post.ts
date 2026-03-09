import { useChatDb } from '../../../utils/chatdb';

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { mdno, aino, mdname, useyn, tkcost, memo } = body;

    if (!aino || !mdname) {
        throw createError({
            statusCode: 400,
            message: 'AI Model No (aino) and Model Name (mdname) are required'
        });
    }

    const db = useChatDb();

    try {
        if (mdno) {
            // Update
            await db.execute(
                `UPDATE aimodel 
                 SET aino = ?, mdname = ?, useyn = ?, tkcost = ?, memo = ?, udt = NOW()
                 WHERE mdno = ?`,
                [aino, mdname, useyn, tkcost, memo, mdno]
            );
        } else {
            // Insert
            await db.execute(
                `INSERT INTO aimodel (aino, mdname, useyn, tkcost, memo, cdt) 
                 VALUES (?, ?, ?, ?, ?, NOW())`,
                [aino, mdname, useyn, tkcost, memo]
            );
        }

        return { success: true };
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            message: 'Failed to save AI model: ' + error.message
        });
    }
});
