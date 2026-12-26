const net = require('net');
const path = require('path');

function pipePath(i) {
  if (process.platform === 'win32') return `\\\\?\\pipe\\discord-ipc-${i}`;
  const dir = process.env.XDG_RUNTIME_DIR || process.env.TMPDIR || '/tmp';
  return path.join(dir, `discord-ipc-${i}`);
}

function encode(op, data) {
  const body = Buffer.from(JSON.stringify(data));
  const head = Buffer.alloc(8);
  head.writeInt32LE(op, 0);
  head.writeInt32LE(body.length, 4);
  return Buffer.concat([head, body]);
}

function connect(clientId, onReady, onClose, i = 0) {
  const socket = net.createConnection(pipePath(i));
  let connected = false;
  let buffer = Buffer.alloc(0);
  const client = {
    ready: false,
    setActivity(activity) {
      if (!client.ready) return;
      socket.write(encode(1, {
        cmd: 'SET_ACTIVITY',
        args: { pid: process.pid, activity },
        nonce: String(Date.now())
      }));
    },
    destroy() { onClose = () => {}; socket.destroy(); }
  };

  socket.on('connect', () => {
    connected = true;
    socket.write(encode(0, { v: 1, client_id: clientId }));
  });
  socket.on('data', chunk => {
    buffer = Buffer.concat([buffer, chunk]);
    while (buffer.length >= 8) {
      const op = buffer.readInt32LE(0);
      const length = buffer.readInt32LE(4);
      if (buffer.length < 8 + length) return;
      let msg = {};
      try { msg = JSON.parse(buffer.subarray(8, 8 + length).toString()); } catch {}
      buffer = buffer.subarray(8 + length);
      if (op === 3) socket.write(encode(4, msg));
      else if (op === 2) socket.destroy();
      else if (msg.evt === 'READY') { client.ready = true; onReady(client); }
      else if (msg.evt === 'ERROR') console.error('[Uzenix]', msg.data && msg.data.message);
    }
  });
  socket.on('error', () => {});
  socket.on('close', () => {
    client.ready = false;
    if (!connected && i < 9) {
      const next = connect(clientId, onReady, onClose, i + 1);
      client.destroy = () => next.destroy();
      client.setActivity = a => next.setActivity(a);
    } else onClose();
  });
  return client;
}

module.exports = { connect };
