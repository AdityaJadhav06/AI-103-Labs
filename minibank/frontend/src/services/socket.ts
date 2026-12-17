import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io('/', {
      auth: cb => cb({ token: localStorage.getItem('minibank_token') }),
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });
  }
  return socket;
}


// The server derives room membership from the verified identity.
export function subscribeToTenant(_tenantId: number) { getSocket().connect(); }
export function subscribeToCustomer(_customerId: number) { getSocket().connect(); }
export function closeSocket() {
  socket?.disconnect();
  socket = null;
}
