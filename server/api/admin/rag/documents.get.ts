import { useChatDb } from '../../../utils/chatdb';
import { getCollectionDocuments } from '../../../utils/ragService';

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
        const docs = await getCollectionDocuments(collectionName);

        return docs;
    } catch (error: any) {
        if (error.statusCode) throw error;
        throw createError({
            statusCode: 500,
            message: 'Failed to fetch documents: ' + error.message
        });
    }
});
