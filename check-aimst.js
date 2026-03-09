import { useChatDb } from './server/utils/chatdb';

async function checkAimst() {
    const db = useChatDb();
    try {
        const [columns] = await db.query('DESCRIBE aimst');
        console.log('Columns for aimst:');
        columns.forEach(c => console.log(` - ${c.Field} (${c.Type})`));
    } catch (error) {
        console.error('Error checking aimst:', error);
    } finally {
        await db.end();
    }
}

checkAimst();
