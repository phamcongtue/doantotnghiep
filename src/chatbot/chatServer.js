const { Server } = require("socket.io");
// test deploy socket
// Lưu trạng thái hội thoại của từng client
const userContext = {};

function initChat(server) {
  const io = new Server(server, {
    cors: {
      origin: [
        "http://localhost:3000",                  // local FE
        "https://phamtuecaulong.vercel.app"        // 🔴 FE deploy (Vercel)
      ],
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  io.on("connection", (socket) => {
    console.log("⚡ Client connected:", socket.id);

    // Khởi tạo context
    userContext[socket.id] = { step: null };

    // Gửi lời chào ban đầu
    socket.emit("load_messages", [
      { sender: "Bot", text: "Xin chào 👋, tôi có thể giúp gì cho bạn?" }
    ]);

    // Nhận tin nhắn từ client
    socket.on("send_message", (data) => {
      console.log("💬 Khách gửi:", data);

      let msg = data.text.toLowerCase();
      let reply = "Xin lỗi, tôi chưa hiểu ý bạn 😅";

      // ---- xử lý ngữ cảnh ----
      if (userContext[socket.id].step === "choosing_racket") {
        if (msg.includes("nhẹ")) {
          reply = "✨ Với vợt nhẹ, mình gợi ý dòng Yonex Nanoflare – dễ điều khiển và phù hợp người mới.";
        } else if (msg.includes("cân bằng")) {
          reply = "⚖️ Vợt cân bằng thì Yonex Arcsaber là lựa chọn tuyệt vời.";
        } else if (msg.includes("thiên công")) {
          reply = "💥 Nếu bạn thích smash mạnh, thử Yonex Astrox – rất hợp lối đánh tấn công.";
        } else {
          reply = "Bạn muốn loại vợt nhẹ, cân bằng hay thiên công?";
        }
        userContext[socket.id].step = null;
      }
      else if (msg.includes("chào")) {
        reply = "Chào bạn 👋 Rất vui được hỗ trợ!";
      }
      else if (msg.includes("tư vấn")) {
        reply = "🏸 Shop có nhiều loại vợt. Bạn thích vợt nhẹ, cân bằng hay thiên công?";
        userContext[socket.id].step = "choosing_racket";
      }
      else if (msg.includes("thanh toán")) {
        reply = "💳 Bạn có thể thanh toán qua: COD, chuyển khoản ngân hàng hoặc VNPay.";
      }
      else if (msg.includes("tạm biệt")) {
        reply = "Tạm biệt nhé 👋 Hẹn gặp lại!";
      }
      else {
        reply = "Bạn vừa nói: " + data.text;
      }

      // Gửi tin nhắn khách
      socket.emit("receive_message", data);

      // Bot trả lời
      socket.emit("receive_message", { sender: "Bot", text: reply });
    });

    socket.on("disconnect", () => {
      console.log("❌ Client disconnected:", socket.id);
      delete userContext[socket.id];
    });
  });
}

module.exports = initChat;
