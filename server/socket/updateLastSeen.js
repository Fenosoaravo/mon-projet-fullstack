// mon-projet/server/socket/updateLastSeen.js:
const db = require("../config/db");

module.exports = (userId, online = false) => {

    return new Promise((resolve, reject) => {

        const sql = online
            ? `
                UPDATE users
                SET
                    is_online = 1,
                    last_seen = NULL
                WHERE id = ?
              `
            : `
                UPDATE users
                SET
                    is_online = 0,
                    last_seen = NOW()
                WHERE id = ?
              `;

        db.query(sql, [userId], (err) => {

            if (err) return reject(err);

            resolve();

        });

    });

};