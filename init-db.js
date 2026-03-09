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

async function initDb() {
  try {
    console.log('Creating tables...');

    // chatbotcfg table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS chatbotcfg (
        CfgKey VARCHAR(50) PRIMARY KEY,
        CfgVal TEXT NOT NULL,
        Description TEXT,
        UpdatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('Created chatbotcfg');

    // aimodel table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS aimodel (
        ModelID INT AUTO_INCREMENT PRIMARY KEY,
        Provider VARCHAR(50) NOT NULL COMMENT 'OpenAI, Gemini, Claude',
        ModelName VARCHAR(100) NOT NULL,
        APIKey VARCHAR(255),
        IsActive BOOLEAN DEFAULT TRUE,
        CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Created aimodel');

    // msgmst table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS msgmst (
        msgno BIGINT AUTO_INCREMENT PRIMARY KEY,
        mdno INT NULL COMMENT 'Linked to aimodel.ModelID',
        userno INT NULL COMMENT 'Linked to staffmst.staff_no',
        msgbr INT NULL COMMENT 'Conversation Branch/Topic ID',
        msg TEXT COMMENT 'Message Content',
        roll VARCHAR(30) COMMENT 'user or assistant',
        cdt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await pool.query('CREATE INDEX IF NOT EXISTS idx_msgmst_msgbr ON msgmst(msgbr)');
    console.log('Created msgmst');


  } catch (error) {
    console.error('Error creating tables:', error);
  } finally {
    await pool.end();
  }
}

initDb();
