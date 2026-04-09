const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);

// Configurar Socket.io (permite conexiones desde tu página web en GitHub Pages)
const io = new Server(server, {
    cors: {
        origin: "*", 
        methods: ["GET", "POST"]
    }
});

// 🟢 Esta es la ruta secreta para el Cron Job
// Responde "pong" cada 10 minutos para que Render.com no apague el servidor
app.get('/ping', (req, res) => {
    console.log('Ping recibido, servidor despierto ⚡');
    res.send('pong');
});

// 💬 Lógica principal del Chat (WebSockets)
io.on('connection', (socket) => {
    // Tomamos solo los primeros 5 caracteres del ID para que se vea más limpio en la terminal
    const userId = socket.id.substring(0, 5);
    console.log(`[+] Un compañero se conectó: ${userId}`);

    // Avisar a TODOS los conectados que alguien nuevo entró (Mensaje de Sistema)
    io.emit('sistema', { 
        tipo: 'info', 
        mensaje: `Cliente [${userId}] se ha conectado al servidor.` 
    });

    // Cuando el servidor recibe un mensaje de chat de alguien...
    socket.on('mensaje', (data) => {
        // ...lo retransmite inmediatamente a TODOS los clientes
        io.emit('mensaje', data); 
    });

    // Cuando alguien cierra la pestaña o pierde el internet...
    socket.on('disconnect', () => {
        console.log(`[-] Un compañero se desconectó: ${userId}`);
        
        // Avisar a TODOS los que quedan que alguien salió (Mensaje de Sistema)
        io.emit('sistema', { 
            tipo: 'info', 
            mensaje: `Cliente [${userId}] se ha desconectado.` 
        });
    });
});

// Arrancar el servidor
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 Servidor de chat Pro corriendo a la perfección en el puerto ${PORT}`);
});