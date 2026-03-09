import { useChatDb } from '../../../utils/chatdb';

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { aino, ainame, apikey, tmpt, topk, topp } = body;

    if (!ainame) {
        throw createError({
            statusCode: 400,
            message: 'AI Name (ainame) is required'
        });
    }

    const db = useChatDb();

    try {
        if (aino) {
            // Update
            await db.execute(
                `UPDATE aimst 
                 SET ainame = ?, apikey = ?, tmpt = ?, topk =?, topp=?, udt = NOW()
                 WHERE aino = ?`,
                [ainame, apikey, tmpt, topk, topp, aino]
            );
        } else {
            // Insert
            await db.execute(
                `INSERT INTO aimst (ainame, apikey, tmpt, topk, topp, cdt) 
                 VALUES (?, ?, ?, ?, ?, NOW())`,
                [ainame, apikey, tmpt, topk, topp]
            );
        }

        return { success: true };
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            message: 'Failed to save AI tool: ' + error.message
        });
    }
});
