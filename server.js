// Pocket Plaza server. Needs only Node 18+. Run: node server.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 8080;
const ROOMS = ['plaza', 'beach', 'arcade'];
const LIMITS = { skin: 5, hair: 4, hairColor: 6, top: 8, bottom: 8, hat: 4 };
const PHRASES = 9; // must match the list in public/index.html
const FIRST = ['Sunny', 'Pixel', 'Comet', 'Maple', 'Rocket', 'Berry', 'Echo', 'Nova'];
const LAST = ['Otter', 'Finch', 'Panda', 'Gecko', 'Koala', 'Fox', 'Yak', 'Newt'];
const players = new Map(); // secret token -> player
let nextId = 1;

const int = (v, max) => (Number.isInteger(v) && v >= 0 && v < max ? v : 0);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Number(v) || 0));
const look = (l = {}) => Object.fromEntries(Object.entries(LIMITS).map(([k, n]) => [k, int(l[k], n)]));
const pub = ({ id, name, room, x, y, look }) => ({ id, name, room, x, y, look });

function broadcast(room, msg) {
  for (const p of players.values())
    if (p.room === room && p.stream) p.stream.write(`data: ${JSON.stringify(msg)}\n\n`);
}
const roster = (room) => broadcast(room, {
  type: 'roster',
  players: [...players.values()].filter((p) => p.room === room && p.stream).map(pub),
});

function body(req) {
  return new Promise((resolve) => {
    let s = '';
    req.on('data', (c) => { s += c; if (s.length > 2000) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(s) || {}); } catch { resolve({}); } });
  });
}
const send = (res, code, obj) => {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
};

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(fs.readFileSync(path.join(__dirname, 'public', 'index.html')));
  }
  if (req.method === 'GET' && url.pathname === '/bouah.wav') {
    res.writeHead(200, { 'Content-Type': 'audio/wav' });
    return res.end(fs.readFileSync(path.join(__dirname, 'public', 'bouah.wav')));
  }
  if (req.method === 'GET' && url.pathname === '/events') {
    const p = players.get(url.searchParams.get('token'));
    if (!p) return send(res, 404, {});
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' });
    if (p.stream) p.stream.end();
    p.stream = res;
    clearTimeout(p.expire);
    req.on('close', () => {
      if (p.stream !== res) return;
      p.stream = null;
      roster(p.room);
      p.expire = setTimeout(() => players.delete(p.token), 30000);
    });
    return roster(p.room);
  }
  if (req.method !== 'POST') return send(res, 404, {});
  const data = await body(req);
  if (url.pathname === '/join') {
    if (players.size >= 200) return send(res, 503, {});
    const id = nextId++;
    const p = {
      id, token: crypto.randomUUID(), room: 'plaza', x: 160, y: 170, look: look(data.look), last: 0,
      name: FIRST[crypto.randomInt(FIRST.length)] + ' ' + LAST[crypto.randomInt(LAST.length)],
    };
    p.expire = setTimeout(() => players.delete(p.token), 30000);
    players.set(p.token, p);
    return send(res, 200, { token: p.token, ...pub(p) });
  }
  const p = players.get(data.token);
  if (!p) return send(res, 404, {});
  if (url.pathname === '/move') {
    p.x = clamp(data.x, 16, 304);
    p.y = clamp(data.y, 100, 225);
    roster(p.room);
  } else if (url.pathname === '/look') {
    p.look = look(data.look);
    roster(p.room);
  } else if (url.pathname === '/room' && ROOMS.includes(data.room)) {
    const old = p.room;
    p.room = data.room;
    roster(old);
    roster(p.room);
  } else if (url.pathname === '/say' && Date.now() - p.last > 1000) {
    p.last = Date.now();
    broadcast(p.room, { type: 'say', id: p.id, phrase: int(data.phrase, PHRASES) });
  }
  send(res, 200, {});
}).listen(PORT, () => console.log(`Pocket Plaza on http://localhost:${PORT}`));
