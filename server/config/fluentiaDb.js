// const mysql = require("mysql2");
// const dotenv = require("dotenv");

// dotenv.config();

// const fluentiaDb = mysql.createConnection({
//   host: "127.0.0.1",
//   port: 3306,
//   user: process.env.DB_USER || "root",
//   password: process.env.DB_PASSWORD || "",
//   database: "fluentia",
// });

// fluentiaDb.connect((err) => {
//   if (err) {
//     console.error("❌ Erreur connexion MySQL Fluentia :", err.message);
//     return;
//   }

//   console.log("✅ MySQL Fluentia connecté");
// });

// module.exports = fluentiaDb;

// const mysql = require("mysql2");
// const dotenv = require("dotenv");

// dotenv.config();

// const fluentiaDb = mysql.createPool({
//   host: process.env.DB_HOST || "127.0.0.1",
//   user: process.env.DB_USER || "root",
//   password: process.env.DB_PASSWORD || "",
//   database: "fluentia",

//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0,

//   charset: "utf8mb4",
// });

// fluentiaDb.getConnection((err, connection) => {
//   if (err) {
//     console.error("❌ Erreur connexion MySQL Fluentia :", err);
//     return;
//   }

//   console.log("✅ Connexion MySQL Fluentia réussie.");

//   connection.release();
// });

// module.exports = fluentiaDb;


const mysql = require("mysql2");
const dotenv = require("dotenv");

dotenv.config();

const fluentiaDb = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME_FLUENTIA || "fluentia",

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  charset: "utf8mb4"
});

// Vérification de la connexion MySQL
fluentiaDb.getConnection((err, connection) => {
  if (err) {
    console.error(
      "FLUENTIA MYSQL CONNECTION ERROR:",
      err.message
    );
    return;
  }

  console.log("Fluentia MySQL connection successful.");

  connection.release();
});

module.exports = fluentiaDb;
