// mon-projet-fullstack/server/server.js:
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");

require("dotenv").config();

const verifyToken = require("./middleware/authMiddleware");

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const fluentiaAuthRoutes = require("./routes/fluentiaAuth");
const fluentiaLearningRoutes = require("./routes/fluentiaLearning");
const fluentiaExercisesRoutes = require("./routes/fluentiaExercises");
const fluentiaAdminRoutes = require("./routes/fluentiaAdmin");
const fluentiaAdminAuthRoutes = require("./routes/fluentiaAdminAuth");
const adminAuthMiddleware = require("./middleware/adminAuthMiddleware");
// const fluentiaLessonRoutes = require("./routes/fluentiaLesson");
// const fluentiaLessonsRoutes = require("./routes/fluentiaLessons");
const friendshipRoutes = require("./routes/friendships");
const postRoutes = require("./routes/posts");
const reactRoutes = require("./routes/react");
const commentsRoutes = require("./routes/comments");
const reactComRouter = require("./routes/reactCom");
const storiesRoute = require("./routes/stories");
const storyReactRoutes = require("./routes/storyReact");
const notificationsRoutes = require("./routes/notification");
const storyViewRoutes = require("./routes/storyView");
const userAboutRoutes = require("./routes/userAbout");
const userSkillsRoutes = require("./routes/userSkills");
const boxRoutes = require("./routes/box");
const fluentiaAIRoutes = require("./routes/fluentiaAI");

// ===== SOCKET =====
const socketHandler = require("./socket/socket");

const app = express();
const server = http.createServer(app);

// ================= SOCKET.IO =================

const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true
    },

    transports: ["websocket"],

    pingTimeout: 60000,

    pingInterval: 25000
});

// lancement complet du systÃ¨me Presence
socketHandler(io);

// io.on("connection", (socket) => {
//   console.log("ðŸŸ¢ User connected :", socket.id);

//   socket.on("joinRoom", (userId) => {
//     socket.join(userId.toString());
//     console.log(`ðŸ“¥ User ${userId} joined room ${userId}`);
//   });

//   socket.on("disconnect", () => {
//     console.log("ðŸ”´ User disconnected :", socket.id);
//   });
// });

// rendre io accessible
app.set("io", io);

// ================= MIDDLEWARE =================

app.use(cors());

app.use(express.json());

app.use(bodyParser.json());

app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// ================= ROUTES =================

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/fluentia/auth", fluentiaAuthRoutes);
// app.use("/api/fluentia/admin", verifyToken, fluentiaAdminRoutes);
app.use("/api/fluentia", fluentiaLearningRoutes);
app.use("/api/fluentia/exercises", fluentiaExercisesRoutes);
app.use("/api/fluentia/admin-auth", fluentiaAdminAuthRoutes);
app.use("/api/fluentia/admin", adminAuthMiddleware, fluentiaAdminRoutes);
// app.use("/api/fluentia", fluentiaLessonRoutes);
// app.use("/api/fluentia/lessons", fluentiaLessonsRoutes);
app.use("/api/friendships", friendshipRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/react", reactRoutes);
app.use("/api/comments", commentsRoutes);
app.use("/api/reactCom", reactComRouter);
app.use("/api/stories", storiesRoute);
app.use("/api/story-react", storyReactRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/story-view", storyViewRoutes);
app.use("/api/about", userAboutRoutes);
app.use("/api/skills", userSkillsRoutes);
app.use("/api/box", boxRoutes);
app.use("/api/fluentia/ai", verifyToken, fluentiaAIRoutes);

// ================= TEST =================

app.get("/api/protected", verifyToken, (req, res) => {

    res.json({

        message: "AccÃ¨s autorisÃ© ðŸ”",

        user: req.user

    });

});

// ================= HOME =================

app.get("/", (req, res) => {

    res.send("Backend is running...");

});

// ================= ERROR =================

app.use((err, req, res, next) => {

    console.error(err);

    res.status(500).json({

        message: "Erreur serveur backend"

    });

});

// ================= START =================

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {

    console.log(`ðŸš€ Server running on port ${PORT}`);

});
