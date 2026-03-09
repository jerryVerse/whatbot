import { ChromaClient } from 'chromadb';
import { OpenAIEmbeddings } from '@langchain/openai';
import { Chroma } from '@langchain/community/vectorstores/chroma';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { useChatDb } from './chatdb';

const CHROMA_URL = process.env.CHROMA_DB_URL || 'http://localhost:8000';

// ChromaDB Client singleton
let chromaClient: ChromaClient | null = null;

export const getChromaClient = () => {
    if (!chromaClient) {
        chromaClient = new ChromaClient({ path: CHROMA_URL });
    }
    return chromaClient;
};

// Get embeddings instance
const getEmbeddings = () => {
    if (!process.env.OPENAI_API_KEY) {
        throw new Error('OpenAI API Key is required for RAG embeddings');
    }
    return new OpenAIEmbeddings({
        openAIApiKey: process.env.OPENAI_API_KEY
    });
};

/**
 * 문서를 청킹하고 ChromaDB collection에 임베딩
 */
export const embedDocuments = async (
    collectionName: string,
    text: string,
    metadata: { filename: string;[key: string]: any }
) => {
    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1500,
        chunkOverlap: 200,
        separators: ['\n---\n', '\n\n', '\n', ' '],
    });

    const docs = await splitter.createDocuments(
        [text],
        [metadata]
    );

    // Add filename to each chunk's metadata
    docs.forEach((doc: any, i: number) => {
        doc.metadata = {
            ...doc.metadata,
            chunkIndex: i,
            totalChunks: docs.length,
        };
    });

    const embeddings = getEmbeddings();
    await Chroma.fromDocuments(docs, embeddings, {
        collectionName,
        url: CHROMA_URL,
    });

    return docs.length;
};

/**
 * 특정 collection에서 유사도 검색
 * ChromaDB 3.x 호환: 직접 클라이언트로 쿼리하여 default-embed 의존성 문제 우회
 */
export const getRagContext = async (query: string, collectionName?: string) => {
    try {
        const embeddings = getEmbeddings();
        const targetCollection = collectionName || 'whatbot-rag';

        // OpenAI 임베딩으로 쿼리 벡터 생성
        const queryEmbedding = await embeddings.embedQuery(query);

        // ChromaDB 클라이언트로 직접 collection 접근 및 쿼리
        const client = getChromaClient();
        const collection = await client.getCollection({ name: targetCollection });

        const results = await collection.query({
            queryEmbeddings: [queryEmbedding],
            nResults: 3,
        });

        if (!results.documents || !results.documents[0] || results.documents[0].length === 0) {
            console.log(`No results found in collection: ${targetCollection}`);
            return '';
        }

        console.log(`Found ${results.documents[0].length} results in collection: ${targetCollection}`);
        return results.documents[0].filter(Boolean).join('\n\n');
    } catch (error) {
        console.error('RAG search error:', error);
        return '';
    }
};

/**
 * 여러 collection에서 동시에 검색 (부서 + 공통)
 */
export const searchMultipleCollections = async (query: string, collectionNames: string[]) => {
    const results = await Promise.allSettled(
        collectionNames.map(name => getRagContext(query, name))
    );

    return results
        .filter((r): r is PromiseFulfilledResult<string> => r.status === 'fulfilled' && !!r.value)
        .map(r => r.value)
        .join('\n\n');
};

/**
 * Collection의 문서 목록 조회
 */
export const getCollectionDocuments = async (collectionName: string) => {
    try {
        const client = getChromaClient();
        const collection = await client.getCollection({ name: collectionName });
        const result = await collection.get();

        return {
            ids: result.ids,
            documents: result.documents,
            metadatas: result.metadatas,
            count: result.ids.length,
        };
    } catch (error) {
        console.error('Get documents error:', error);
        return { ids: [], documents: [], metadatas: [], count: 0 };
    }
};

/**
 * Collection에서 특정 문서 삭제
 */
export const deleteDocumentsFromCollection = async (collectionName: string, ids: string[]) => {
    const client = getChromaClient();
    const collection = await client.getCollection({ name: collectionName });
    await collection.delete({ ids });
};

/**
 * ChromaDB collection 생성
 */
export const createCollection = async (collectionName: string) => {
    const client = getChromaClient();
    await client.getOrCreateCollection({ name: collectionName });
};

/**
 * ChromaDB collection 삭제
 */
export const deleteCollection = async (collectionName: string) => {
    const client = getChromaClient();
    await client.deleteCollection({ name: collectionName });
};

/**
 * 사용자 부서에 맞는 RAG collection에서 검색
 * deptno=0(공용) + 사용자 부서의 RAG collection을 검색
 */
export const searchAllCollections = async (query: string, deptno?: number | null) => {
    try {
        const db = useChatDb();
        let sql = 'SELECT collection FROM ragcategory WHERE doccnt > 0';
        const params: any[] = [];

        if (deptno && deptno > 0) {
            // 사용자 부서 + 공용(deptno=0) RAG만 검색
            sql += ' AND (deptno = 0 OR deptno = ?)';
            params.push(deptno);
        }
        // deptno가 없거나 0이면 모든 collection 검색 (관리자 등)

        const [rows]: any = await db.query(sql, params);
        if (!rows || rows.length === 0) {
            console.log('No RAG collections with documents found');
            return '';
        }
        const collectionNames = rows.map((r: any) => r.collection);
        console.log('Searching RAG collections:', collectionNames, 'for deptno:', deptno || 'all');
        return await searchMultipleCollections(query, collectionNames);
    } catch (error) {
        console.error('searchAllCollections error:', error);
        return '';
    }
};

