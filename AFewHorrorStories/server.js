const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const storage = require('./storage');
const registerSockets = require('./sockets');

const port = process.env.PORT || 1337;

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// ONLY the public folder can be downloaded by browsers.
// data/ (passwords, profiles) and all the server code stay private.
app.use(express.static(path.join(__dirname, 'public')));

registerSockets(io); // every socket.io message is handled in ./sockets

storage.init().then(() => {
    server.listen(port, () => console.log(`Server running on port ${port}`));
});
