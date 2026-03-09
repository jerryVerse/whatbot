
const mysql = require('mysql2/promise');

async function checkSchema() {
    const connection = await mysql.createConnection({
        host: '192.168.30.191',
        user: 'root',
        password: 'dmsvc1db@#598949',
        database: 'whatbot',
        port: 3306
    });

    try {
        const [rows] = await connection.execute('DESCRIBE chatbotcfg');
        console.log(JSON.stringify(rows, null, 2));
    } catch (e) {
        console.error(e);
    } finally {
        await connection.end();
    }
}

checkSchema();
