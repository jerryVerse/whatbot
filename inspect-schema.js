import mysql from 'mysql2/promise';

const dbConfig = {
    host: '192.168.30.191',
    user: 'root',
    password: 'dmsvc1db@#598949',
    database: 'svcdb1',
    port: 3306
};

async function inspectSchema() {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected to svc1db. Inspecting schemas...');

        const tables = ['staffmst', 'shopdept', 'usermst', 'ordmst', 'ordsub'];

        for (const table of tables) {
            console.log(`\n--- Schema for ${table} ---`);
            try {
                const [rows] = await connection.execute(`DESCRIBE ${table}`);
                rows.forEach(row => {
                    console.log(`${row.Field}: ${row.Type}`);
                });
            } catch (e) {
                console.log(`Table ${table} not found or error: ${e.message}`);
            }
        }

    } catch (error) {
        console.error('Connection failed:', error);
    } finally {
        if (connection) await connection.end();
    }
}

inspectSchema();
