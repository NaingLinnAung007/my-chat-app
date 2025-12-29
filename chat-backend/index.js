require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// MongoDB ချိတ်ဆက်ခြင်း
mongoose.connect("သင်၏_Atlas_Connection_String_ဒီမှာထည့်ပါ")
  .then(() => console.log("DB Connected"))
  .catch(err => console.log(err));

// Message Schema
const Message = mongoose.model('Message', {
  user: String,
  text: String,
  createdAt: { type: Date, default: Date.now }
});

io.on('connection', (socket) => {
  // Message ဟောင်းတွေ ပို့ပေးခြင်း
  Message.find().limit(50).then(msgs => socket.emit('oldMessages', msgs));

  // Message အသစ် လက်ခံခြင်း
  socket.on('message', async (data) => {
    const newMsg = new Message(data);
    await newMsg.save();
    io.emit('message', data); // လူတိုင်းဆി ပြန်ပို့ပေးခြင်း
  });
});

server.listen(process.env.PORT || 3000, () => console.log("Server running..."));