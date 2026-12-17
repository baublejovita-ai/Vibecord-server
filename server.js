const http = require("http");
const WebSocket = require("ws");

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({
      status: "online",
      server: "Vibecord"
    }));
  }

  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Vibecord server is running!");
});

const wss = new WebSocket.Server({ server });

wss.on("connection", (socket) => {
  console.log("New Vibecord connection");

  socket.send(JSON.stringify({
    type: "connected",
    message: "Connected to Vibecord!"
  }));

  socket.on("message", (data) => {
    let message;

    try {
      message = JSON.parse(data.toString());
    } catch {
      return;
    }

    if (
      message.type !== "chat" ||
      typeof message.channelId !== "string" ||
      typeof message.text !== "string" ||
      message.text.length > 4000
    ) return;

    const outgoing = JSON.stringify({
      type: "chat",
      channelId: message.channelId,
      sender: String(message.sender || "User").slice(0, 60),
      text: message.text,
      sentAt: Date.now()
    });

    wss.clients.forEach((client) => {
      if (
        client !== socket &&
        client.readyState === WebSocket.OPEN
      ) {
        client.send(outgoing);
      }
    });
  });

  socket.on("close", () => {
    console.log("Vibecord user disconnected");
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("Vibecord server online on port " + PORT);
});
