import { useChatDb } from '../../../utils/chatdb';
import { deleteCollection } from '../../../utils/ragService';

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const catno = query.catno;

    if (!catno) {
        throw createError({
            statusCode: 400,
            message: 'catno is required'
        });
    }

    const db = useChatDb();

    try {
        // Get collection name first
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

        // Delete ChromaDB collection
        try {
            await deleteCollection(collectionName);
        } catch (e) {
            console.warn('ChromaDB collection deletion failed (may not exist):', e);
        }

        // Delete from DB
        await db.execute('DELETE FROM ragcategory WHERE catno = ?', [catno]);

        return { success: true };
    } catch (error: any) {
        if (error.statusCode) throw error;
        throw createError({
            statusCode: 500,
            message: 'Failed to delete RAG category: ' + error.message
        });
    }
});
