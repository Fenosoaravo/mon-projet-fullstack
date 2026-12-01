// mon-projet-fullstack/server/socket/presence.js:
module.exports = {

    userOnline(io, userId) {

        io.emit("user-online", {

            userId,

            online: true

        });

    },

    userOffline(io, userId, lastSeen) {

        io.emit("user-offline", {

            userId,

            online: false,

            lastSeen

        });

    }

  };