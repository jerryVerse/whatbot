import mysql from 'mysql2/promise';

const dbConfig = {
    host: '192.168.30.191',
    user: 'root',
    password: 'dmsvc1db@#598949',
    database: 'whatbot',
    port: 3306
};

async function testConnection() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        console.log('Successfully connected to database!');
        await connection.end();
    } catch (error) {
        console.error('Connection failed:', error);
    }
}

testConnection();
