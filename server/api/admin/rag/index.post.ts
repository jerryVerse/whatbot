import { useChatDb } from '../../../utils/chatdb';
import { createCollection } from '../../../utils/ragService';

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { catname, description, deptno } = body;

    if (!catname) {
        throw createError({
            statusCode: 400,
            message: 'catname is required'
        });
    }

    // Generate collection name (ChromaDB requires: [a-zA-Z0-9_-], 3-63 chars, must start/end with alphanumeric)
    const sanitized = catname
        .replace(/[가-힣ㄱ-ㅎㅏ-ㅣ]/g, '')  // Remove Korean characters
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '');
    const suffix = Date.now().toString(36);
    const collection = 'rag_' + (sanitized || 'cat') + '_' + suffix;

    const db = useChatDb();

    try {
        // Create ChromaDB collection
        await createCollection(collection);

        // Insert into DB
        const [result]: any = await db.execute(
            'INSERT INTO ragcategory (catname, deptno, collection, description) VALUES (?, ?, ?, ?)',
            [catname, deptno || 0, collection, description || null]
        );

        return {
            success: true,
            catno: result.insertId,
            collection
        };
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            message: 'Failed to create RAG category: ' + error.message
        });
    }
});
