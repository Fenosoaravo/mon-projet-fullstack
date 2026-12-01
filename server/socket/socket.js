// mon-projet/server/socket/socket.js:
const onlineUsers = require("./onlineUsers");
const heartbeat = require("./heartbeat");
const presence = require("./presence");
const updateLastSeen = require("./updateLastSeen");


module.exports = (io) => {


    // =====================================
    // VERIFICATION DES HEARTBEATS
    // =====================================

    setInterval(async () => {

        const now = Date.now();


        for (const [userId, user] of onlineUsers.entries()) {


            user.sockets = user.sockets.filter(socket => {

                return now - socket.lastHeartbeat < 60000;

            });



            // Aucun appareil connecté
            if (user.sockets.length === 0) {


                onlineUsers.delete(userId);


                // Mise à jour last_seen
                await updateLastSeen(userId);



                presence.userOffline(
                    io,
                    userId,
                    now
                );


            } else {


                onlineUsers.set(
                    userId,
                    user
                );

            }

        }


    }, 10000);





    // =====================================
    // CONNECTION SOCKET
    // =====================================

    io.on("connection", (socket) => {


        console.log(
            "🟢 Connected :",
            socket.id
        );



        heartbeat(
            io,
            socket
        );





        // =====================================
        // JOIN USER
        // =====================================

        socket.on("joinRoom", async ({ userId }) => {


                if (!userId) return;


                userId = Number(userId);
                socket.userId = userId;



                socket.join(
                    userId.toString()
                );



                let user = onlineUsers.get(userId);



                if (!user) {

                    user = {
                        sockets:[]
                    };

                }



                const exists = user.sockets.find(
                    s => s.socketId === socket.id
                );



                if (!exists) {


                    user.sockets.push({

                        socketId: socket.id,

                        lastHeartbeat: Date.now()

                    });


                }




                onlineUsers.set(
                    userId,
                    user
                );




                // mettre online dans DB
                await updateLastSeen(userId,true);




                presence.userOnline(
                    io,
                    userId
                );




                socket.emit(
                    "online-users",
                    Array.from(onlineUsers.keys()
                    )
                );




                console.log(
                    "ONLINE USERS :",
                    Array.from(
                        onlineUsers.keys()
                    )
                );


            }
        );







        // =====================================
        // DISCONNECT
        // =====================================


        socket.on(
            "disconnect",
            async () => {


                if (!socket.userId)
                    return;



                const user =
                    onlineUsers.get(
                        socket.userId
                    );



                if (!user)
                    return;




                user.sockets =
                    user.sockets.filter(
                        s =>
                        s.socketId !== socket.id
                    );




                // dernier appareil fermé
                if(user.sockets.length === 0){



                    onlineUsers.delete(
                        socket.userId
                    );



                    await updateLastSeen(
                        socket.userId,false
                    );



                    presence.userOffline(

                        io,

                        socket.userId,

                        Date.now()

                    );



                }
                else{


                    onlineUsers.set(
                        socket.userId,
                        user
                    );


                }





                console.log(
                    "🔴 Disconnected :",
                    socket.id
                );



            }
        );



    });


};