'use strict';

const $ = (id) => document.getElementById(id);

const PLATFORM_META = {
  discord: {
    label: 'Discord',
    color: '#5865F2',
    icon: '<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.058a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>',
  },
  telegram: {
    label: 'Telegram',
    color: '#229ED9',
    icon: '<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>',
  },
  steam: {
    label: 'Steam',
    color: '#66c0f4',
    icon: '<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.523 2.029 4.523 4.524s-2.028 4.524-4.523 4.524h-.106l-4.076 2.911c0 .052.004.105.004.16 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z"/></svg>',
  },
};

const STATUS_TEXT = {
  online: 'в сети',
  idle: 'неактивен',
  dnd: 'не беспокоить',
  offline: 'не в сети',
};

const state = {
  token: localStorage.getItem('fh_token') || null,
  user: JSON.parse(localStorage.getItem('fh_user') || 'null'),
  friends: [],
  currentFriendId: null,
  pending: null,
  pollTimer: null,
};

let selectedPlatform = null;

function showScreen(name) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  $(name).classList.add('active');
}

function showToast(text, isError) {
  const t = $('toast');
  t.textContent = text;
  t.classList.toggle('error', !!isError);
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 3200);
}

async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (state.token) headers['Authorization'] = 'Bearer ' + state.token;
  const res = await fetch(path, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Ошибка сервера');
  return data;
}

function gradientCss(gradient) {
  return `background: linear-gradient(135deg, ${gradient[0]}, ${gradient[1]})`;
}

function initials(name) {
  return name.trim().slice(0, 2).toUpperCase();
}

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function renderModeBadges(config) {
  const items = [
    { label: 'Telegram-бот', on: config.telegramBot },
    { label: 'Discord webhook', on: config.discordWebhook },
  ];
  $('mode-badges').innerHTML = items
    .map((i) => `<span class="badge ${i.on ? 'on' : 'off'}">${i.label}: ${i.on ? 'подключён' : 'демо'}</span>`)
    .join('');
}

async function loadConfig() {
  try {
    renderModeBadges(await api('/api/config'));
  } catch {}
}

/* ---------- ЭКРАН 1: ВХОД ---------- */

document.querySelectorAll('.platform-card').forEach((card) => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.platform-card').forEach((c) => c.classList.remove('selected'));
    card.classList.add('selected');
    selectedPlatform = card.dataset.platform;
  });
});

$('btn-start').addEventListener('click', async () => {
  const nickname = $('nickname').value.trim();
  if (!nickname) return showToast('Введи никнейм', true);
  if (!selectedPlatform) return showToast('Выбери сеть: Discord, Telegram или Steam', true);

  $('btn-start').disabled = true;
  try {
    const data = await api('/api/auth/start', {
      method: 'POST',
      body: { nickname, platform: selectedPlatform },
    });
    state.pending = data;

    const meta = PLATFORM_META[selectedPlatform];
    const iconBox = $('verify-platform-icon');
    iconBox.innerHTML = meta.icon;
    iconBox.style.background = meta.color + '2b';
    iconBox.style.color = meta.color;

    $('code-display').textContent = data.code;
    $('code-input').value = '';
    const hint = $('code-hint');
    const inputWrap = $('code-input-wrap');

    if (data.mode === 'telegram' && data.deepLink) {
      inputWrap.classList.add('hidden');
      $('tg-deeplink').href = data.deepLink;
      $('telegram-actions').classList.remove('hidden');
      $('verify-instruction').textContent = 'Подтверждение через настоящего Telegram-бота';
      hint.innerHTML = `
        <b>Что делать:</b>
        <ol>
          <li>Нажми зелёную кнопку ниже — откроется чат с ботом</li>
          <li>В Telegram нажми <b>«Запустить»</b> — команда с кодом подставится сама</li>
          <li>Отправь сообщение (Enter)</li>
          <li>Вернись сюда и нажми <b>«Проверить и войти»</b></li>
        </ol>`;
    } else if (data.mode === 'telegram') {
      inputWrap.classList.remove('hidden');
      $('telegram-actions').classList.add('hidden');
      $('verify-instruction').textContent = 'Демо-подтверждение (бот не подключён на сервере)';
      hint.innerHTML = `
        <b>Что делать:</b>
        <ol>
          <li>Скопируй код из синего поля выше</li>
          <li>Введи его в строку ниже</li>
          <li>Нажми <b>«Проверить и войти»</b></li>
        </ol>
        ⚠️ Это демо: чтобы проверять настоящие Telegram-аккаунты, владелец сервера должен указать токен бота (см. README).`;
    } else {
      inputWrap.classList.remove('hidden');
      $('telegram-actions').classList.add('hidden');
      $('verify-instruction').textContent = `Подтверждение входа в ${meta.label}`;
      hint.innerHTML = `
        <b>Что делать:</b>
        <ol>
          <li>Скопируй код из синего поля выше</li>
          <li>Введи его в строку ниже</li>
          <li>Нажми <b>«Проверить и войти»</b></li>
        </ol>
        ⚠️ Это демо-подтверждение: настоящий Discord/Steam не подключён. Настоящую проверку умеет только Telegram-бот (README).`;
    }

    showScreen('screen-verify');
  } catch (e) {
    showToast(e.message, true);
  } finally {
    $('btn-start').disabled = false;
  }
});

$('nickname').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') $('btn-start').click();
});

/* ---------- ЭКРАН 2: ПОДТВЕРЖДЕНИЕ ---------- */

$('code-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') $('btn-check').click();
});

$('btn-back').addEventListener('click', () => showScreen('screen-login'));

$('btn-check').addEventListener('click', async () => {
  if (!state.pending) return;
  const enteredCode = $('code-input').value.trim();
  if (enteredCode && enteredCode !== state.pending.code) {
    return showToast('Код не совпадает. Проверь цифры и попробуй ещё', true);
  }
  $('btn-check').disabled = true;
  try {
    const data = await api('/api/auth/confirm', {
      method: 'POST',
      body: { sessionId: state.pending.sessionId, code: enteredCode || state.pending.code },
    });
    state.token = data.token;
    state.user = data.user;
    localStorage.setItem('fh_token', data.token);
    localStorage.setItem('fh_user', JSON.stringify(data.user));
    showToast('Аккаунт подтверждён! Добро пожаловать ✦');
    await enterApp();
  } catch (e) {
    showToast(e.message, true);
  } finally {
    $('btn-check').disabled = false;
  }
});

/* ---------- ЭКРАН 3: ПРИЛОЖЕНИЕ ---------- */

async function enterApp() {
  showScreen('screen-app');
  await refreshFriends();
  if (!state.currentFriendId && state.friends.length) {
    await openChat(state.friends[0].id);
  }
  if (state.pollTimer) clearInterval(state.pollTimer);
  state.pollTimer = setInterval(pollUpdates, 2500);
}

async function refreshFriends() {
  try {
    const data = await api('/api/friends');
    state.user = data.user;
    state.friends = data.friends;
    renderMe();
    renderFriends();
    if (state.currentFriendId) {
      const still = state.friends.find((f) => f.id === state.currentFriendId);
      if (still) renderChatHeader(still);
    }
  } catch (e) {
    if (e.message.includes('авториз')) logout();
  }
}

async function pollUpdates() {
  if (!state.currentFriendId) return;
  try {
    const data = await api('/api/chat/' + state.currentFriendId);
    renderMessages(data.messages);
  } catch {}
}

function logout() {
  localStorage.removeItem('fh_token');
  localStorage.removeItem('fh_user');
  state.token = null;
  state.user = null;
  if (state.pollTimer) clearInterval(state.pollTimer);
  showScreen('screen-login');
}

function renderMe() {
  if (!state.user) return;
  const meta = PLATFORM_META[state.user.platform];
  const av = $('me-avatar');
  av.textContent = initials(state.user.displayName);
  av.setAttribute('style', gradientCss([meta.color, '#8b5cf6']));
  $('me-name').textContent = state.user.displayName;
  $('me-platform').textContent = `аккаунт подтверждён · ${meta.label}`;
}

function renderFriends() {
  const query = $('friend-search').value.trim().toLowerCase();
  const list = $('friends-list');
  list.innerHTML = '';

  const filtered = state.friends.filter((f) => f.name.toLowerCase().includes(query));
  const onlineCount = state.friends.filter((f) => f.status === 'online').length;
  $('friends-online-count').textContent = `${onlineCount} в сети`;

  const sorted = [...filtered].sort((a, b) => {
    const order = { online: 0, idle: 1, dnd: 2, offline: 3 };
    return order[a.status] - order[b.status];
  });

  if (!sorted.length) {
    list.innerHTML = '<div style="padding:18px;text-align:center;color:var(--text-dim);font-size:13.5px">Никого не найдено</div>';
    return;
  }

  for (const f of sorted) {
    const row = document.createElement('div');
    row.className = 'friend-row' + (f.id === state.currentFriendId ? ' active' : '');
    const meta = PLATFORM_META[f.platform];
    row.innerHTML = `
      <div class="avatar-wrap">
        <div class="avatar" style="${gradientCss(f.gradient)}">${escapeHtml(initials(f.name))}</div>
        <span class="status-dot status-${f.status}"></span>
      </div>
      <div class="friend-info">
        <div class="friend-name">${escapeHtml(f.name)}</div>
        <div class="friend-sub">${STATUS_TEXT[f.status]} · ${escapeHtml(f.tag)}</div>
      </div>
      <span class="p-badge ${f.platform}" title="${meta.label}">${meta.icon}</span>
    `;
    row.addEventListener('click', () => openChat(f.id));
    list.appendChild(row);
  }
}

$('friend-search').addEventListener('input', renderFriends);

async function openChat(friendId) {
  state.currentFriendId = friendId;
  const friend = state.friends.find((f) => f.id === friendId);
  if (!friend) return;
  renderFriends();
  $('chat-empty').classList.add('hidden');
  $('chat-active').classList.remove('hidden');
  renderChatHeader(friend);
  $('msg-input').focus();
  try {
    const data = await api('/api/chat/' + friendId);
    renderMessages(data.messages);
  } catch (e) {
    showToast(e.message, true);
  }
}

function renderChatHeader(friend) {
  const meta = PLATFORM_META[friend.platform];
  const av = $('chat-avatar');
  av.textContent = initials(friend.name);
  av.setAttribute('style', gradientCss(friend.gradient));
  $('chat-name').textContent = friend.name;
  $('chat-status').textContent = `${STATUS_TEXT[friend.status]} · ${meta.label} ${friend.tag}`;
}

function renderMessages(messages) {
  const box = $('messages');
  if (!messages) return;
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
  box.innerHTML = messages
    .map(
      (m) => `
      <div class="msg ${m.from === 'me' ? 'me' : 'friend'}">
        ${escapeHtml(m.text)}
        <span class="time">${formatTime(m.time)}</span>
      </div>`
    )
    .join('');
  if (nearBottom || messages[messages.length - 1]?.from === 'me') {
    box.scrollTop = box.scrollHeight;
  }
}

$('send-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = $('msg-input');
  const text = input.value.trim();
  if (!text || !state.currentFriendId) return;
  input.value = '';
  try {
    const data = await api('/api/chat/' + state.currentFriendId, {
      method: 'POST',
      body: { text },
    });
    const current = state.currentFriendId;
    const history = await api('/api/chat/' + current);
    renderMessages(history.messages);
  } catch (err) {
    showToast(err.message, true);
    input.value = text;
  }
});

$('msg-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    $('send-form').requestSubmit();
  }
});

/* ---------- СТАРТ ---------- */

(async function init() {
  loadConfig();
  if (state.token) {
    try {
      await enterApp();
      return;
    } catch {
      logout();
    }
  }
  showScreen('screen-login');
})();
