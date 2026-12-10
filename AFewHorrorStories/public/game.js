import { connect, clearToken } from './connect.js';

const socket = connect(); // same token = the server knows who you are on this page too

socket.emit('getMyLobby', {}, (res) => {
  if (!res.ok) { clearToken(); location.href = '/'; return; }                 // not logged in
  if (!res.lobby || !res.lobby.started) { location.href = '/manage.html'; return; } // no running game
  document.getElementById('info').textContent =
    `Lobby ${res.lobby.id} - players: ${res.lobby.players.join(', ')}`;
  // from here: build your game
});

document.getElementById('leaveBtn').addEventListener('click', () => {
  socket.emit('leaveGame', {}, () => { location.href = '/manage.html'; });
});
