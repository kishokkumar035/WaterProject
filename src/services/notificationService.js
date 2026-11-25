/**
 * In-process SSE notification bus.
 * Admin clients connect via GET /admin/notifications/stream
 * and receive a JSON event whenever a new order is placed.
 */

const clients = new Set();

function addClient(res) {
    clients.add(res);
}

function removeClient(res) {
    clients.delete(res);
}

function broadcast(event, payload) {
    const data = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const res of clients) {
        try { res.write(data); } catch { clients.delete(res); }
    }
}

module.exports = { addClient, removeClient, broadcast };
