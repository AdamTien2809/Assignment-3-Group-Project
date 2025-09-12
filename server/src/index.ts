import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";
import { registerSocketHandlers } from "./socket.js";
import { cleanupEmptyRooms } from "./state/roomManager.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT ? Number(process.env.PORT) : 3001;

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Serve static files from client directory in development
const clientDir = path.resolve(__dirname, "../../client");
app.use(express.static(clientDir));

// In production, serve client build if present
const clientDist = path.resolve(__dirname, "../../client/dist");
app.use(express.static(clientDist));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/socket.io") || req.path.startsWith("/health")) return next();
  res.sendFile(path.join(clientDist, "index.html"), (err) => {
    if (err) next();
  });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: ["http://localhost:5173", "*"], methods: ["GET", "POST"] },
});

registerSocketHandlers(io);

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

// Cleanup empty rooms after 10 minutes
setInterval(() => cleanupEmptyRooms(10 * 60 * 1000), 30 * 1000);


