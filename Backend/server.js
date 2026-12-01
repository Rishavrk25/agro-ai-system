import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import shipmentRoutes from "./routes/shipmentRoutes.js";
import weatherRoutes from "./routes/weatherRoutes.js";
import priceRoutes from "./routes/priceRoutes.js";
import locationRoutes from "./routes/locationRoutes.js";
import ttsRoutes from "./routes/ttsRoutes.js";
import { Server } from "socket.io";
import http from "http";
import { simulate } from "./controllers/simulationController.js";

const app = express();
dotenv.config();

// Bypass self-signed certificate errors caused by local network proxies/antivirus
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const PORT = process.env.PORT || 5000;

//-------------- Socket server --------------------
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});
// make io accessible globally
app.set("io", io);
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);
});
server.listen(PORT,"0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
//---------------------------------------------------

// db connection
connectDB();

// Middlewares
app.use(cors());
app.use(express.json()); // converts JSON → JavaScript object

// Test routes
app.get("/", (req, res) => {
  res.send("Agro AI System API is running");
});

// Routes
app.use("/api/shipments", shipmentRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/prices", priceRoutes);
app.use("/api/location", locationRoutes);
app.use("/api/tts", ttsRoutes);

// simulation
app.post("/api/simulate", simulate);
