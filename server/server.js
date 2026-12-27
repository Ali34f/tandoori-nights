const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);

// Setup WebSocket server for real-time order updates
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Track active user connections for targeted notifications
const activeConnections = new Map();

io.on('connection', (socket) => {
  socket.on('user_connected', (userId) => {
    // Join user to their own room for private notifications
    socket.join(`user_${userId}`);
    activeConnections.set(userId, socket.id);
    socket.emit('connection_confirmed', { socketId: socket.id });
  });

  socket.on('disconnect', () => {
    for (const [userId, socketId] of activeConnections.entries()) {
      if (socketId === socket.id) {
        activeConnections.delete(userId);
        break;
      }
    }
  });
});

// Make Socket.IO available to route handlers
app.set('socketio', io);
app.set('activeConnections', activeConnections);

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/menu', require('./routes/menu'));
app.use('/api/orders', require('./routes/orders'));

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Indian Restaurant API',
    version: '1.0.0',
    websocket: 'enabled',
    endpoints: {
      auth: '/api/auth',
      menu: '/api/menu',
      orders: '/api/orders'
    }
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'running',
    websocket: io ? 'active' : 'inactive',
    connections: activeConnections.size,
    timestamp: new Date().toISOString()
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path
  });
});

app.use((err, req, res, next) => {
  res.status(500).json({
    success: false,
    message: 'Server error',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

const PORT = process.env.PORT || 5001;

if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`WebSocket server ready`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

module.exports = { app, io, server };