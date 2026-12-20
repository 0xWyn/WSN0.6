import dotenv from "dotenv";
import http from "http";
import mongoose from "mongoose";
import { Server } from "socket.io";
import cron from "node-cron";
import app from "./app.js";
import { configureSocket } from "./socket/socketConfig.js";
import { deleteExpiredClans } from "./scripts/deleteExpiredClans.js";

dotenv.config();

const mongoURI = process.env.MONGO_URI;
const port = process.env.PORT || 5000;

const server = http.createServer(app);
cron.schedule("0 0 1 */1 *", async () => {
    console.log("Running scheduled clan deletion...");
    await deleteExpiredClans();
});
const allowedOrigins = ["http://localhost:5173", "http://localhost:4173"];

export const io = new Server(server, {
    cors: {
        origin: allowedOrigins,
        credentials: true,
    },
    pingInterval: 25000,
    pingTimeout: 60000,
});

configureSocket(io);

console.log(port);
mongoose
    .connect(mongoURI)
    .then(() => {
        console.log("🚀 App connected to mongoDB");
        server.listen(port, () => {
            console.log(`🔌 App live at ${port}`);
        });
    })
    .catch((error) => {
        console.log(error);
    });
