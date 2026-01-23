const express = require("express");
const dotenv = require("dotenv");
const routes = require("./routes");
const cors = require("cors");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
const http = require("http");
const initChat = require("./chatbot/chatServer");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ================= Middleware =================
app.use(
  cors({
    origin: [
      "http://localhost:3000",                 // chạy local
      "https://phamtuecaulong.vercel.app"        // 🔴 đổi thành link FE của bạn
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "token"],
    credentials: true,
  })
);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb" }));
app.use(bodyParser.json());
app.use(cookieParser());

// ================= Routes =================
routes(app);

const chatbotRoute = require("./routes/chatbot");
app.use("/api/chatbot", chatbotRoute);

// ================= Test route =================
app.get("/", (req, res) => {
  res.send("API is running 🚀");
});

// ================= MongoDB =================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connect to database!"))
  .catch((err) => console.log("❌ Database error:", err));

// ================= Socket.io =================
const server = http.createServer(app);
initChat(server);

// ================= Run Server =================
server.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});
