import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
  },
});

app.get("/", (req, res) => {
  res.send("hello world");
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Join room
  socket.on("join-room", ({ roomName, userName }) => {
    socket.join(roomName);

    console.log(`${socket.id} joined ${roomName}`);

    // Notify all OLD users only
    socket.to(roomName).emit("user-joined", {
      type: "system",
      text: `${userName}  joined the room`
    });
  });

  // Send message to room
  socket.on("room-message", ({ room, message, userName }) => {
    io.to(room).emit("room-message", {
      type:"user",
      text:message,
      userName
    });
  });


  // Leave room
  socket.on("leave-room", (roomName) => {
    socket.leave(roomName);
    console.log(`${socket.id} left ${roomName}`);
  });
});

export default server;
