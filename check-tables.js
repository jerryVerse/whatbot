import { createPool } from 'mysql2/promise';

const pool = createPool({
    host: '192.168.30.191',
    user: 'root',
    password: 'dmsvc1db@#598949',
    database: 'whatbot',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function checkTables() {
    try {
        const [rows] = await pool.query(`
      SELECT TABLE_NAME 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = 'whatbot' 
      AND TABLE_NAME IN ('chatbotcfg', 'aimst', 'aimodel')
    `);

        console.log('Existing tables:', rows.map(r => r.TABLE_NAME));

        for (const table of rows) {
            const [columns] = await pool.query(`DESCRIBE ${table.TABLE_NAME}`);
            console.log(`\nColumns for ${table.TABLE_NAME}:`);
            columns.forEach(c => console.log(` - ${c.Field} (${c.Type})`));
        }

    } catch (error) {
        console.error('Error checking tables:', error);
    } finally {
        await pool.end();
    }
}

checkTables();
