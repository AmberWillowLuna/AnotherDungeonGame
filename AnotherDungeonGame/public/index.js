import { connect, saveToken, clearToken } from './connect.js';

const socket = connect();
const form = document.getElementById('authForm');
const message = document.getElementById('message');

// the server can not be reached (stopped, crashed, blocked by a proxy...): tell the player
socket.on('connect_error', () => { message.textContent = 'Cannot connect to the server. Try again in a moment.'; });
socket.on('connect', () => { if (message.textContent.startsWith('Cannot connect')) message.textContent = ''; });

// Already logged in (valid token from last time)? Skip this page.
socket.emit('getProfile', {}, (res) => {
    if (res.ok) location.href = '/manage.html';
    else clearToken(); // old / dead token
});

// event = 'login' or 'register'. The last argument is the "ack": the server's answer.
function send(event) {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    socket.emit(event, { username, password }, (res) => {
        if (!res.ok) {
            message.textContent = res.error;
            return;
        }
        saveToken(res.token);          // remember who we are...
        location.href = '/manage.html'; // ...and go to the next page
    });
}

form.addEventListener('submit', (e) => {
    e.preventDefault(); // Enter key = log in
    send('login');
});
document.getElementById('registerBtn').addEventListener('click', () => send('register'));