import { useChatDb } from '../../../utils/chatdb';
import { embedDocuments } from '../../../utils/ragService';

export default defineEventHandler(async (event) => {
    const formData = await readMultipartFormData(event);

    if (!formData || formData.length === 0) {
        throw createError({
            statusCode: 400,
            message: 'No file uploaded'
        });
    }

    // Extract catno and file from form data
    let catno: string | null = null;
    let fileData: { filename: string; data: Buffer; type: string } | null = null;

    for (const part of formData) {
        if (part.name === 'catno') {
            catno = part.data.toString();
        } else if (part.name === 'file') {
            fileData = {
                filename: part.filename || 'unknown',
                data: part.data,
                type: part.type || 'text/plain'
            };
        }
    }

    if (!catno || !fileData) {
        throw createError({
            statusCode: 400,
            message: 'catno and file are required'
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

        // Extract text from file
        let text = '';
        const filename = fileData.filename.toLowerCase();

        if (filename.endsWith('.pdf')) {
            // PDF parsing (dynamic import to avoid ENOENT at module load)
            // @ts-ignore - pdf-parse has no type declarations
            const pdfParse = (await import('pdf-parse')).default;
            const pdfData = await pdfParse(fileData.data);
            text = pdfData.text;
        } else if (filename.endsWith('.xlsx') || filename.endsWith('.xls')) {
            // Excel parsing — 행 블록 단위로 변환하여 검색 품질 향상
            const XLSX = await import('xlsx');
            const workbook = XLSX.read(fileData.data, { type: 'buffer' });
            const textBlocks: string[] = [];
            for (const sheetName of workbook.SheetNames) {
                const sheet = workbook.Sheets[sheetName];
                if (!sheet) continue;
                const rows: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });
                const header = rows[0] || [];
                for (let r = 1; r < rows.length; r++) {
                    const row = rows[r];
                    if (!row || row.every((cell: any) => cell === null || cell === undefined || cell === '')) continue;
                    // 각 행을 key: value 블록으로 변환 (빈 셀 제외)
                    const entries = header
                        .map((h: any, idx: number) => {
                            const val = row[idx];
                            if (val === null || val === undefined || val === '') return null;
                            return `${h || 'col' + idx}: ${val}`;
                        })
                        .filter(Boolean);
                    if (entries.length > 0) {
                        textBlocks.push(`[시트: ${sheetName}]\n${entries.join('\n')}`);
                    }
                }
            }
            text = textBlocks.join('\n---\n');
        } else if (filename.endsWith('.txt') || filename.endsWith('.md')) {
            // Plain text / Markdown
            text = fileData.data.toString('utf-8');
        } else {
            throw createError({
                statusCode: 400,
                message: 'Unsupported file type. Supported: .txt, .md, .pdf, .xlsx, .xls'
            });
        }

        if (!text.trim()) {
            throw createError({
                statusCode: 400,
                message: 'File content is empty'
            });
        }

        // Embed documents into ChromaDB
        const chunkCount = await embedDocuments(collectionName, text, {
            filename: fileData.filename,
            uploadedAt: new Date().toISOString(),
        });

        // Update document count in DB
        await db.execute(
            'UPDATE ragcategory SET doccnt = doccnt + 1, udt = NOW() WHERE catno = ?',
            [catno]
        );

        return {
            success: true,
            filename: fileData.filename,
            chunkCount,
            message: `${fileData.filename} — ${chunkCount}개 청크로 임베딩 완료`
        };
    } catch (error: any) {
        if (error.statusCode) throw error;
        throw createError({
            statusCode: 500,
            message: 'Failed to upload and embed document: ' + error.message
        });
    }
});
