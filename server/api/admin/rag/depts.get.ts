import { useSvcdb1 } from '../../../utils/svcdb1';

export default defineEventHandler(async (event) => {
    const db = useSvcdb1();

    try {
        const [rows] = await db.query(`
            SELECT dt.DeptNo, dt.Name AS DeptName
            FROM   shopdept dt
            WHERE  dt.ShopNo = 1
                AND dt.UseYN = 'Y'
                AND dt.DeptNo IN (
                    SELECT DISTINCT DeptNo 
                    FROM   staffmst 
                    WHERE  ddt IS NULL
                )
            ORDER BY dt.Name
        `);
        return rows;
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            message: 'Failed to fetch departments: ' + error.message
        });
    }
});
