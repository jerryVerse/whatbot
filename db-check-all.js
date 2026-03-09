import mysql from 'mysql2/promise';

const pool = mysql.createPool({
    host: '192.168.30.191',
    user: 'root',
    password: 'dmsvc1db@#598949',
    database: 'whatbot',
    port: 3306
});

async function checkAll() {
    const results = [];
    try {
        // 1. Show all tables
        const [tables] = await pool.query('SHOW TABLES');
        results.push('=== All tables in whatbot DB ===');
        tables.forEach(t => results.push(' - ' + Object.values(t)[0]));

        // 2. Check ragcategory table
        results.push('\n=== ragcategory table ===');
        try {
            const [cols] = await pool.query('DESCRIBE ragcategory');
            results.push('Columns:');
            cols.forEach(c => results.push('  ' + c.Field + ' (' + c.Type + ') ' + (c.Key || '') + ' ' + (c.Extra || '')));
            const [ragRows] = await pool.query('SELECT * FROM ragcategory LIMIT 10');
            results.push('Data (' + ragRows.length + ' rows):');
            ragRows.forEach(r => results.push('  ' + JSON.stringify(r)));
        } catch (e) {
            results.push('ERROR: ' + e.message);
        }

        // 3. Check chatbotcfg
        results.push('\n=== chatbotcfg table ===');
        try {
            const [cfgRows] = await pool.query('SELECT * FROM chatbotcfg LIMIT 5');
            results.push('Data (' + cfgRows.length + ' rows):');
            cfgRows.forEach(r => results.push('  ' + JSON.stringify(r)));
        } catch (e) {
            results.push('ERROR: ' + e.message);
        }

        // 4. Check aimst
        results.push('\n=== aimst table ===');
        try {
            const [aiRows] = await pool.query('SELECT * FROM aimst LIMIT 5');
            results.push('Data (' + aiRows.length + ' rows):');
            aiRows.forEach(r => results.push('  ' + JSON.stringify(r)));
        } catch (e) {
            results.push('ERROR: ' + e.message);
        }

        // 5. Check aimodel
        results.push('\n=== aimodel table ===');
        try {
            const [mdRows] = await pool.query('SELECT * FROM aimodel LIMIT 5');
            results.push('Data (' + mdRows.length + ' rows):');
            mdRows.forEach(r => results.push('  ' + JSON.stringify(r)));
        } catch (e) {
            results.push('ERROR: ' + e.message);
        }

        // 6. Check msgmst
        results.push('\n=== msgmst table ===');
        try {
            const [cols] = await pool.query('DESCRIBE msgmst');
            results.push('Columns:');
            cols.forEach(c => results.push('  ' + c.Field + ' (' + c.Type + ')'));
            const [rows] = await pool.query('SELECT * FROM msgmst LIMIT 3');
            results.push('Data (' + rows.length + ' rows):');
            rows.forEach(r => results.push('  ' + JSON.stringify(r)));
        } catch (e) {
            results.push('ERROR: ' + e.message);
        }

        // 7. Check chathistory
        results.push('\n=== chathistory table ===');
        try {
            const [rows] = await pool.query('SELECT * FROM chathistory LIMIT 3');
            results.push('EXISTS - ' + rows.length + ' rows');
        } catch (e) {
            results.push('NOT EXISTS: ' + e.message);
        }

    } catch (error) {
        results.push('General Error: ' + error.message);
    } finally {
        await pool.end();
    }

    // Write results to file
    const fs = await import('fs');
    fs.writeFileSync('db-check-results.txt', results.join('\n'), 'utf8');
    console.log('Results written to db-check-results.txt');
}

checkAll();
