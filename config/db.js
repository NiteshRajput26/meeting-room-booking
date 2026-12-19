
const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
  host: "127.0.0.1",
  port: 3307,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 10000,
  timezone: "Z",
  enableKeepAlive: true,
  allowPublicKeyRetrieval: true
});

module.exports = pool;
