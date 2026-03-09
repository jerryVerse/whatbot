import { useChatDb } from "../../utils/chatdb";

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

    const [rows] = await db.query(
        `SELECT m.msgno, m.mdno, m.staffno, m.msgbr, m.msg, m.roll, m.cdt,
                a.mdname
         FROM msgmst m
         LEFT JOIN aimodel a ON m.mdno = a.mdno
         WHERE m.msgbr = ? 
         ORDER BY m.msgno ASC`,
        [msgbr]
    );

    return rows;
});
