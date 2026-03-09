import { useChatDb } from "../../utils/chatdb";
import { getUserFromEvent } from "../../utils/auth";

export default defineEventHandler(async (event) => {
    const user = getUserFromEvent(event);
    const staffno = user?.staffno || null;

    const db = useChatDb();

    // staffno가 있으면 해당 사용자의 대화만, 없으면 전체
    let sql = `
        SELECT 
            m.msgbr,
            MIN(CASE WHEN m.roll = 'user' THEN m.msg END) as firstMsg,
            MAX(m.cdt) as lastDate,
            MAX(m.mdno) as mdno,
            (SELECT a.mdname FROM aimodel a WHERE a.mdno = MAX(m.mdno) LIMIT 1) as modelName
        FROM msgmst m
    `;
    const params: any[] = [];

    if (staffno) {
        sql += ` WHERE m.staffno = ?`;
        params.push(staffno);
    }

    sql += `
        GROUP BY m.msgbr
        ORDER BY lastDate DESC
    `;

    const [rows] = await db.query(sql, params);
    return rows;
});
