import mysql from 'mysql2/promise';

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

export const useChatDb = () => pool;
