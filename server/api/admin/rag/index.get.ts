import { useChatDb } from '../../../utils/chatdb';
import { useSvcdb1 } from '../../../utils/svcdb1';

export default defineEventHandler(async (event) => {
    const db = useChatDb();
    const svcDb = useSvcdb1();

    try {
        const [rows]: any = await db.query('SELECT * FROM ragcategory ORDER BY cdt DESC');

        // 부서명 매핑: svcdb1에서 부서 정보 조회
        const deptNos = [...new Set(rows.map((r: any) => r.deptno).filter((d: number) => d > 0))];
        let deptMap: Record<number, string> = {};

        if (deptNos.length > 0) {
            const [depts]: any = await svcDb.query(
                `SELECT DeptNo, Name AS DeptName FROM shopdept WHERE DeptNo IN (${deptNos.map(() => '?').join(',')})`,
                deptNos
            );
            deptMap = Object.fromEntries(depts.map((d: any) => [d.DeptNo, d.DeptName]));
        }

        // 각 카테고리에 deptname 추가
        return rows.map((r: any) => ({
            ...r,
            deptname: r.deptno === 0 ? '공용' : (deptMap[r.deptno] || `부서 ${r.deptno}`)
        }));
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            message: 'Failed to fetch RAG categories: ' + error.message
        });
    }
});
