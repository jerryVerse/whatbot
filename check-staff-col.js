import mysql from 'mysql2/promise';

const dbConfig = {
    host: '192.168.30.191',
    user: 'root',
    password: 'dmsvc1db@#598949',
    database: 'svcdb1',
    port: 3306
};

async function checkColumns() {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        // Try to select the specific columns we use in auth
        const [rows] = await connection.execute('SELECT SID, Name, DeptNo, RoleCDs FROM staffmst LIMIT 1');
        console.log('Query successful. Rows:', rows);
    } catch (error) {
        console.error('Query failed. Columns might be wrong:', error.message);
        const [desc] = await connection.execute('DESCRIBE staffmst');
        console.log('--- START COLUMNS ---');
        desc.forEach(d => console.log(d.Field));
        console.log('--- END COLUMNS ---');
    }
    finally {
        if (connection) await connection.end();
    }
}

checkColumns();
