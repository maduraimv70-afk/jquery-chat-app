const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// serve static frontend
app.use(express.static(path.join(__dirname, 'public')));

// simple in-memory message history (last 100)
const history = [];

io.on('connection', (socket) => {
  console.log('a user connected', socket.id);

  // send recent history to this client
  socket.emit('history', history);

  // receive a chat message object: { user, text, ts }
  socket.on('chat message', (msg) => {
    // basic validation
    if (!msg || !msg.text) return;
    msg.ts = msg.ts || Date.now();
    history.push(msg);
    if (history.length > 100) history.shift();
    // broadcast to everyone (including sender)
    io.emit('chat message', msg);
  });

  socket.on('disconnect', () => {
    console.log('user disconnected', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
