
import mysql from 'mysql2/promise';

async function run() {
    const pool = mysql.createPool({
        host: '192.168.30.191',
        user: 'root',
        password: 'dmsvc1db@#598949',
        database: 'whatbot',
        port: 3306,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
    });

    try {
        const [rows] = await pool.query('DESCRIBE chatbotcfg');
        console.log(JSON.stringify(rows, null, 2));
    } catch (error) {
        console.error(error);
        process.exit(1);
    } finally {
        await pool.end();
        process.exit(0);
    }
}

run();
