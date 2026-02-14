const express = require('express');
const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
    const server = express();
    const httpServer = createServer(server);
    const io = new Server(httpServer);

    io.on('connection', (socket) => {
        console.log('Client connected:', socket.id);

        // Event: Water command from Web Client
        socket.on('water-plant', () => {
            console.log('Water command received!');
            // Broadcast to ESP32 (or all clients for simplicity)
            io.emit('control-pump', { state: 'ON' });

            // Optional: Turn off after 3 seconds automatically (simulated safety)
            setTimeout(() => {
                io.emit('control-pump', { state: 'OFF' });
            }, 3000);
        });

        // Event: Soil Data from ESP32
        socket.on('sensor-data', (data) => {
            // Broadcast to Web Client
            io.emit('sensor-update', data);
        });

        socket.on('disconnect', () => {
            console.log('Client disconnected:', socket.id);
        });
    });

    server.all('*', (req, res) => {
        return handle(req, res);
    });

    const port = process.env.PORT || 3000;
    httpServer.listen(port, (err) => {
        if (err) throw err;
        console.log(`> Ready on http://localhost:${port}`);
    });
});
