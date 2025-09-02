const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password:'',
  database: 'saree_data',
  waitForConnections: true,
  connectionLimit: 10,   // max number of connections in pool
  queueLimit: 0,         // unlimited
  // Optional timeouts
    // max idle time before releasing connection (mysql2 sets this internally)
});

module.exports = pool;
