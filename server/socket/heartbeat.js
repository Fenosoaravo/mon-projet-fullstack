// mon-projet-fullstack/server/socket/heartbeat.js:
const onlineUsers = require("./onlineUsers");

module.exports = (io, socket) => {

    socket.on("heartbeat", () => {

        if (!socket.userId) return;

        const user = onlineUsers.get(socket.userId);

        if (!user) return;

        const currentSocket = user.sockets.find(
            s => s.socketId === socket.id
        );

        if (!currentSocket) return;

        currentSocket.lastHeartbeat = Date.now();

        onlineUsers.set(socket.userId, user);

    });

};