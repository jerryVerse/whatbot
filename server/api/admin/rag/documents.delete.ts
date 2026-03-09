import { useChatDb } from '../../../utils/chatdb';
import { deleteDocumentsFromCollection } from '../../../utils/ragService';

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { catno, ids } = body;

    if (!catno || !ids || !Array.isArray(ids) || ids.length === 0) {
        throw createError({
            statusCode: 400,
            message: 'catno and ids[] are required'
        });
    }

    const db = useChatDb();

    try {
        // Get collection name
        const [rows]: any = await db.execute(
            'SELECT collection FROM ragcategory WHERE catno = ?',
            [catno]
        );

        if (rows.length === 0) {
            throw createError({
                statusCode: 404,
                message: 'Category not found'
            });
        }

        const collectionName = rows[0].collection;
        await deleteDocumentsFromCollection(collectionName, ids);

        return { success: true, deletedCount: ids.length };
    } catch (error: any) {
        if (error.statusCode) throw error;
        throw createError({
            statusCode: 500,
            message: 'Failed to delete documents: ' + error.message
        });
    }
});
