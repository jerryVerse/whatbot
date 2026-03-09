import { useChatDb } from '../../../utils/chatdb';

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { catno, deptno } = body;

    if (!catno || deptno === undefined || deptno === null) {
        throw createError({
            statusCode: 400,
            message: 'catno and deptno are required'
        });
    }

    const db = useChatDb();

    try {
        await db.execute(
            'UPDATE ragcategory SET deptno = ?, udt = NOW() WHERE catno = ?',
            [deptno, catno]
        );

        return { success: true };
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            message: 'Failed to update RAG category: ' + error.message
        });
    }
});
