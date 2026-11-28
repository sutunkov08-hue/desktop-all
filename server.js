'use strict';

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL || '';

const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
};

const sessions = new Map();
const pending = new Map();

const FRIEND_NAMES = [
  'Артём', 'Ксюша', 'Макс', 'Лиза', 'Данил', 'Соня', 'Влад', 'Настя',
  'Егор', 'Алина', 'Тимур', 'Марина', 'Лёша', 'Даша', 'Рома', 'Юля',
];

const AVATAR_GRADIENTS = [
  ['#5865F2', '#8b5cf6'], ['#229ED9', '#38bdf8'], ['#f97316', '#ef4444'],
  ['#10b981', '#22d3ee'], ['#ec4899', '#f472b6'], ['#8b5cf6', '#ec4899'],
  ['#f59e0b', '#ef4444'], ['#14b8a6', '#22c55e'],
];

const DEMO_REPLIES = [
  'Ага, понял 😄', 'Ого, ты откуда пишешь?', 'Интересно! Расскажи подробнее',
  'Давай позже обсудим', 'Тоже так думаю 👍', 'Ха-ха, ну ты даёшь 😅',
  'Я как раз за компом', 'Скинь скрин, если не сложно', 'Договорились!',
  'Кстати, видел новое обновление?', 'Плюсую', 'Сейчас занят, напишу через час',
];

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeCode() {
  return String(crypto.randomInt(100000, 999999));
}

function makeToken() {
  return crypto.randomBytes(24).toString('hex');
}

function pick(list, seed) {
  return list[seed % list.length];
}

function buildFriends(nickname, platform) {
  const seed = hash(nickname + platform);
  const count = 7 + (seed % 5);
  const friends = [];
  for (let i = 0; i < count; i++) {
    const s = hash(nickname + i + platform);
    const name = pick(FRIEND_NAMES, s);
    const statuses = ['online', 'online', 'idle', 'dnd', 'offline'];
    const platforms = ['discord', 'telegram', 'steam'];
    const fp = platform === 'discord' && i % 3 === 0 ? 'discord'
      : platform === 'telegram' && i % 3 === 1 ? 'telegram'
      : platform === 'steam' && i % 3 === 2 ? 'steam'
      : pick(platforms, s >> 3);
    friends.push({
      id: 'f' + i,
      name: name + (s % 7 === 0 ? '_' + (10 + (s % 89)) : ''),
      status: pick(statuses, s >> 5),
      platform: fp,
      gradient: pick(AVATAR_GRADIENTS, s >> 7),
      tag: '#' + (1000 + (s % 8999)),
    });
  }
  return friends;
}

function seedHistory(session, friend) {
  const msgs = session.messages[friend.id];
  if (msgs.length) return;
  const seed = hash(session.nickname + friend.id);
  const n = 3 + (seed % 5);
  let t = Date.now() - n * 3600000;
  for (let i = 0; i < n; i++) {
    const s = hash(session.nickname + friend.id + i);
    msgs.push({
      id: 'h' + i,
      from: i % 2 === 0 ? 'friend' : 'me',
      text: pick(DEMO_REPLIES, s),
      time: t,
    });
    t += 1800000 + (s % 900000);
  }
}

function sendTelegram(chatId, text) {
  return new Promise((resolve) => {
    const data = JSON.stringify({ chat_id: chatId, text });
    const req = https.request({
      hostname: 'api.telegram.org',
      path: `/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) },
      timeout: 8000,
    }, (res) => {
      res.resume();
      res.on('end', () => resolve(res.statusCode === 200));
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => { req.destroy(); resolve(false); });
    req.write(data);
    req.end();
  });
}

function checkTelegramCode(code) {
  return new Promise((resolve) => {
    https.get({
      hostname: 'api.telegram.org',
      path: `/bot${TELEGRAM_BOT_TOKEN}/getUpdates?limit=50&timeout=0`,
      timeout: 8000,
    }, (res) => {
      let raw = '';
      res.on('data', (c) => { raw += c; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(raw);
          if (!parsed.ok) return resolve(null);
          for (const upd of parsed.result || []) {
            const msg = upd.message || upd.edited_message;
            if (!msg || !msg.text || !msg.from) continue;
            const parts = msg.text.trim().split(/\s+/);
            const sent = parts[0] === '/start' ? parts[1] : msg.text.trim();
            if (sent === code) {
              resolve({
                chatId: msg.from.id,
                name: [msg.from.first_name, msg.from.last_name].filter(Boolean).join(' ') || msg.from.username,
                username: msg.from.username || null,
              });
              return;
            }
          }
          resolve(null);
        } catch { resolve(null); }
      });
    }).on('error', () => resolve(null));
  });
}

function sendDiscordWebhook(text) {
  return new Promise((resolve) => {
    if (!DISCORD_WEBHOOK_URL) return resolve(false);
    const data = JSON.stringify({ content: text });
    const req = https.request(DISCORD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) },
      timeout: 8000,
    }, (res) => {
      res.resume();
      res.on('end', () => resolve(res.statusCode >= 200 && res.statusCode < 300));
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => { req.destroy(); resolve(false); });
    req.write(data);
    req.end();
  });
}

function json(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > 100000) { reject(new Error('too large')); req.destroy(); return; }
      raw += c;
    });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
    req.on('error', reject);
  });
}

function getSession(req) {
  const token = (req.headers['authorization'] || '').replace(/^Bearer\s+/i, '');
  return sessions.get(token) || null;
}

function scheduleDemoReply(session, friend, userText) {
  const s = hash(userText + Date.now());
  const delay = 1500 + (s % 2500);
  setTimeout(() => {
    const msgs = session.messages[friend.id];
    if (!msgs) return;
    msgs.push({
      id: 'r' + Date.now(),
      from: 'friend',
      text: pick(DEMO_REPLIES, s >> 3),
      time: Date.now(),
    });
  }, delay);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (!url.pathname.startsWith('/api/')) {
    let filePath = path.normalize(path.join(PUBLIC_DIR, url.pathname === '/' ? 'index.html' : url.pathname));
    if (!filePath.startsWith(PUBLIC_DIR)) { res.writeHead(403); res.end(); return; }
    fs.readFile(filePath, (err, data) => {
      if (err) {
        fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (e2, index) => {
          if (e2) { res.writeHead(404); res.end('Not found'); return; }
          res.writeHead(200, { 'Content-Type': MIME['.html'] });
          res.end(index);
        });
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      res.end(data);
    });
    return;
  }

  try {
    if (req.method === 'GET' && url.pathname === '/api/config') {
      return json(res, 200, {
        telegramBot: !!TELEGRAM_BOT_TOKEN,
        discordWebhook: !!DISCORD_WEBHOOK_URL,
      });
    }

    if (req.method === 'POST' && url.pathname === '/api/auth/start') {
      const body = await readBody(req);
      const nickname = String(body.nickname || '').trim();
      const platform = String(body.platform || '');
      if (!nickname || nickname.length > 32) return json(res, 400, { error: 'Введите никнейм (до 32 символов)' });
      if (!['discord', 'telegram', 'steam'].includes(platform)) return json(res, 400, { error: 'Выберите платформу' });

      const id = makeToken();
      const code = makeCode();
      pending.set(id, { id, nickname, platform, code, createdAt: Date.now() });

      if (platform === 'telegram' && TELEGRAM_BOT_TOKEN) {
        let botUsername = null;
        try {
          botUsername = await new Promise((resolve) => {
            https.get({
              hostname: 'api.telegram.org',
              path: `/bot${TELEGRAM_BOT_TOKEN}/getMe`,
              timeout: 8000,
            }, (r) => {
              let raw = '';
              r.on('data', (c) => { raw += c; });
              r.on('end', () => {
                try { resolve(JSON.parse(raw).result?.username || null); } catch { resolve(null); }
              });
            }).on('error', () => resolve(null));
          });
        } catch { botUsername = null; }
        return json(res, 200, {
          sessionId: id,
          mode: 'telegram',
          code,
          botUsername,
          deepLink: botUsername ? `https://t.me/${botUsername}?start=${code}` : null,
        });
      }

      return json(res, 200, { sessionId: id, mode: 'code', code });
    }

    if (req.method === 'POST' && url.pathname === '/api/auth/confirm') {
      const body = await readBody(req);
      const p = pending.get(body.sessionId);
      if (!p) return json(res, 400, { error: 'Сессия входа не найдена, начните заново' });
      if (Date.now() - p.createdAt > 15 * 60 * 1000) {
        pending.delete(p.id);
        return json(res, 400, { error: 'Код истёк, начните заново' });
      }

      let confirmed = false;
      let tgUser = null;
      if (p.mode === 'telegram' && TELEGRAM_BOT_TOKEN) {
        tgUser = await checkTelegramCode(p.code);
        confirmed = !!tgUser;
      } else {
        confirmed = String(body.code || '').trim() === p.code;
      }
      if (!confirmed) return json(res, 401, { error: 'Код не совпал. Проверьте и попробуйте ещё раз' });

      pending.delete(p.id);
      const token = makeToken();
      const friends = buildFriends(p.nickname, p.platform);
      const messages = {};
      for (const f of friends) messages[f.id] = [];
      const session = {
        token,
        nickname: p.nickname,
        platform: p.platform,
        displayName: (tgUser && tgUser.name) || p.nickname,
        chatId: tgUser ? tgUser.chatId : null,
        friends,
        messages,
        createdAt: Date.now(),
      };
      sessions.set(token, session);
      for (const f of friends) seedHistory(session, f);
      return json(res, 200, {
        token,
        user: { nickname: session.nickname, displayName: session.displayName, platform: session.platform },
      });
    }

    if (req.method === 'GET' && url.pathname === '/api/friends') {
      const session = getSession(req);
      if (!session) return json(res, 401, { error: 'Не авторизован' });
      return json(res, 200, {
        user: { nickname: session.nickname, displayName: session.displayName, platform: session.platform },
        friends: session.friends,
      });
    }

    const chatMatch = url.pathname.match(/^\/api\/chat\/([\w-]+)$/);
    if (chatMatch) {
      const session = getSession(req);
      if (!session) return json(res, 401, { error: 'Не авторизован' });
      const friend = session.friends.find((f) => f.id === chatMatch[1]);
      if (!friend) return json(res, 404, { error: 'Друг не найден' });

      if (req.method === 'GET') {
        return json(res, 200, { messages: session.messages[friend.id] });
      }

      if (req.method === 'POST') {
        const body = await readBody(req);
        const text = String(body.text || '').trim();
        if (!text || text.length > 2000) return json(res, 400, { error: 'Пустое или слишком длинное сообщение' });
        const msg = { id: 'm' + Date.now(), from: 'me', text, time: Date.now() };
        session.messages[friend.id].push(msg);

        if (friend.platform === 'telegram' && session.chatId && TELEGRAM_BOT_TOKEN) {
          sendTelegram(session.chatId, `📨 ${friend.name}: ${text}`);
        }
        if (friend.platform === 'discord' && DISCORD_WEBHOOK_URL) {
          sendDiscordWebhook(`📨 **${friend.name}** — ${text}`);
        }
        scheduleDemoReply(session, friend, text);
        return json(res, 200, { message: msg });
      }
    }

    json(res, 404, { error: 'Не найдено' });
  } catch (e) {
    json(res, 500, { error: 'Внутренняя ошибка сервера' });
  }
});

setInterval(() => {
  const now = Date.now();
  for (const [id, p] of pending) if (now - p.createdAt > 15 * 60 * 1000) pending.delete(id);
  for (const [t, s] of sessions) if (now - s.createdAt > 24 * 3600 * 1000) sessions.delete(t);
}, 60000);

server.listen(PORT, () => {
  console.log(`FriendHub запущен: http://localhost:${PORT}`);
  console.log(`Telegram-бот: ${TELEGRAM_BOT_TOKEN ? 'подключён' : 'нет (демо-режим кода)'}`);
  console.log(`Discord webhook: ${DISCORD_WEBHOOK_URL ? 'подключён' : 'нет'}`);
});
