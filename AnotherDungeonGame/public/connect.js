// Every page loads this. Each page load makes a NEW socket, and the server has no
// idea who it is - so we send the login token we saved when we logged in.
export function connect() {
  return io({ auth: { token: localStorage.getItem('token') } }); // "io" comes from /socket.io/socket.io.js
}

export const saveToken = (token) => localStorage.setItem('token', token);
export const clearToken = () => localStorage.removeItem('token');
