const conversationEl = document.getElementById('conversation');
const chatListEl = document.getElementById('chat-list');
const pinnedListEl = document.getElementById('pinned-chats');
const sendBtn = document.getElementById('send');
const messageInput = document.getElementById('message-input');
const newChatBtn = document.getElementById('new-chat');
const chatTitleEl = document.getElementById('chat-title');
const modelSelect = document.getElementById('model-select');
const memorySelect = document.getElementById('memory-select');

const knowledgeBase = [
  {
    keywords: ['hello', 'hi', 'hey', 'hola'],
    responses: [
      'Hey there! I\'m Yuta-0.01, your local studio companion. What are we building today?',
      'Hi! Everything stays on this page — no APIs, just us. How can I help?'
    ]
  },
  {
    keywords: ['who are you', 'what are you', 'yuta'],
    responses: [
      'I\'m Yuta-0.01, a lightweight conversational model trained right in Fauer with curated dialogues and fact snippets.',
      'Yuta-0.01 at your service — offline, friendly, and ready with studio-grade memory tricks.'
    ]
  },
  {
    keywords: ['fauer', 'studio', 'app'],
    responses: [
      'Fauer is our interface for experimenting with Yuta-0.01. Spin up new chats, pin threads, and tweak the model persona without leaving the page.',
      'This is Fauer: a cozy corner for model prototyping with sidebar threads and a quick model selector.'
    ]
  },
  {
    keywords: ['help', 'features', 'how'],
    responses: [
      'You can start a fresh chat, pin important ones, and pick between curious or concise Yuta modes. Everything runs locally.',
      'Try creating a new chat from the sidebar, pick a Yuta persona, then send me a prompt. I can recall facts, summarize, and riff on ideas.'
    ]
  },
  {
    keywords: ['thank', 'thanks'],
    responses: [
      'Anytime! I\'m here offline whenever you need a sounding board.',
      'Happy to help — let me know what you want to explore next.'
    ]
  }
];

const factPool = [
  'Yuta-0.01 was primed with short dialogues, idea summaries, and factual snippets to stay grounded.',
  'The model selector toggles between curiosity, terseness, and default balance without calling an API.',
  'Pinned chats stay at the top of your sidebar so research threads are easy to revisit.',
  'Fauer keeps everything client-side: conversations, model settings, and memory style.',
  'The focused memory mode keeps replies on-topic; chatty mode adds more elaboration.',
  'Fact-heavy mode makes Yuta surface concrete details from its internal crib sheet.'
];

const dialoguePairs = [
  ['Tell me a fun fact about Yuta', 'Yuta-0.01 was trained locally — no cloud calls — so it works even when you\'re offline.'],
  ['What can you do?', 'I can brainstorm, rewrite, and summarize using the snippets I was seeded with. Want to try an idea?'],
  ['Summarize Fauer', 'Fauer is a sleek chat workspace with a model selector, pinned threads, and offline-friendly responses.'],
  ['How do pins work?', 'Click the pin on any chat in the sidebar. Pinned threads float to the top for quick access.'],
  ['Remind me what models exist', 'You can chat with the default Yuta-0.01, the Curious flavor, or the Terse one depending on your vibe.'],
  ['What is the vibe of Yuta?', 'Yuta-0.01 keeps responses warm, structured, and fact-aware thanks to its mixed training snippets.']
];

const state = {
  chats: [],
  activeChatId: null
};

function loadState() {
  const stored = localStorage.getItem('fauer-state');
  if (stored) {
    Object.assign(state, JSON.parse(stored));
  } else {
    const chat = createChat('Yuta-0.01 sandbox');
    state.chats.push(chat);
    state.activeChatId = chat.id;
    persistState();
  }
  renderChats();
  renderConversation();
}

function persistState() {
  localStorage.setItem('fauer-state', JSON.stringify(state));
}

function createChat(title = 'New chat') {
  return {
    id: crypto.randomUUID(),
    title,
    pinned: false,
    model: 'yuta-0.01',
    memory: 'focused',
    messages: []
  };
}

function setActiveChat(id) {
  state.activeChatId = id;
  const chat = state.chats.find((c) => c.id === id);
  if (chat) {
    modelSelect.value = chat.model;
    memorySelect.value = chat.memory;
    chatTitleEl.textContent = chat.title;
  }
  renderChats();
  renderConversation();
  persistState();
}

function togglePin(id) {
  const chat = state.chats.find((c) => c.id === id);
  if (chat) {
    chat.pinned = !chat.pinned;
    renderChats();
    persistState();
  }
}

function renderChats() {
  const chats = [...state.chats];
  const pinned = chats.filter((c) => c.pinned);
  const regular = chats.filter((c) => !c.pinned);
  pinnedListEl.innerHTML = '';
  chatListEl.innerHTML = '';
  const createItem = (chat) => {
    const item = document.createElement('div');
    item.className = `chat-item${chat.id === state.activeChatId ? ' active' : ''}`;
    const name = document.createElement('p');
    name.className = 'chat-name';
    name.textContent = chat.title;
    const pin = document.createElement('button');
    pin.className = `pin-btn${chat.pinned ? ' pinned' : ''}`;
    pin.innerHTML = chat.pinned ? '★' : '☆';
    pin.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePin(chat.id);
    });
    item.appendChild(name);
    item.appendChild(pin);
    item.addEventListener('click', () => setActiveChat(chat.id));
    return item;
  };

  pinned.forEach((c) => pinnedListEl.appendChild(createItem(c)));
  regular.forEach((c) => chatListEl.appendChild(createItem(c)));
}

function renderConversation() {
  conversationEl.innerHTML = '';
  const chat = state.chats.find((c) => c.id === state.activeChatId);
  if (!chat) return;
  chatTitleEl.textContent = chat.title;
  chat.messages.forEach((msg) => {
    const bubble = document.createElement('div');
    bubble.className = `message ${msg.role}`;
    bubble.textContent = msg.content;
    conversationEl.appendChild(bubble);
  });
  conversationEl.scrollTop = conversationEl.scrollHeight;
}

function addMessage(role, content) {
  const chat = state.chats.find((c) => c.id === state.activeChatId);
  if (!chat) return;
  chat.messages.push({ role, content });
  if (chat.messages.length === 1 && role === 'user') {
    chat.title = content.slice(0, 32) || chat.title;
  }
  renderConversation();
  persistState();
}

function overlapScore(input, keywords) {
  const tokens = input.toLowerCase().split(/\W+/).filter(Boolean);
  const set = new Set(tokens);
  const matches = keywords.filter((kw) => set.has(kw));
  return matches.length / (keywords.length || 1);
}

function pickResponse(prompt, modelFlavor, memoryStyle) {
  const matches = knowledgeBase
    .map((entry) => ({ score: overlapScore(prompt, entry.keywords), entry }))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score);

  if (matches.length > 0) {
    const pick = matches[0].entry.responses;
    return pick[Math.floor(Math.random() * pick.length)];
  }

  const pairMatch = dialoguePairs.find(([q]) => prompt.toLowerCase().includes(q.toLowerCase().split(' ')[0]));
  if (pairMatch) return pairMatch[1];

  let base = `Here are a couple of details I can share: ${factPool.sort(() => 0.5 - Math.random()).slice(0, 2).join(' ')} `;
  if (memoryStyle === 'chatty') {
    base += 'I\'ll keep riffing if you want more angles.';
  } else if (memoryStyle === 'facts') {
    base += 'I focused on concrete takeaways per your fact-heavy setting.';
  }

  if (modelFlavor === 'yuta-0.01-curious') {
    base = 'Curious mode speaking — ' + base + ' What should we dig into next?';
  } else if (modelFlavor === 'yuta-0.01-terse') {
    base = base.replace('Here are a couple of details I can share: ', 'Quick hits: ');
  }

  return base;
}

function handleSend() {
  const content = messageInput.value.trim();
  if (!content) return;
  addMessage('user', content);
  messageInput.value = '';
  autoResize();
  const chat = state.chats.find((c) => c.id === state.activeChatId);
  if (!chat) return;
  chat.model = modelSelect.value;
  chat.memory = memorySelect.value;
  const response = pickResponse(content, chat.model, chat.memory);
  setTimeout(() => {
    addMessage('ai', response);
  }, 180);
}

function autoResize() {
  messageInput.style.height = 'auto';
  messageInput.style.height = messageInput.scrollHeight + 'px';
}

newChatBtn.addEventListener('click', () => {
  const chat = createChat('New chat');
  state.chats.unshift(chat);
  setActiveChat(chat.id);
  persistState();
});

sendBtn.addEventListener('click', handleSend);
messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
});

modelSelect.addEventListener('change', () => {
  const chat = state.chats.find((c) => c.id === state.activeChatId);
  if (chat) {
    chat.model = modelSelect.value;
    persistState();
  }
});

memorySelect.addEventListener('change', () => {
  const chat = state.chats.find((c) => c.id === state.activeChatId);
  if (chat) {
    chat.memory = memorySelect.value;
    persistState();
  }
});

messageInput.addEventListener('input', autoResize);

loadState();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    createChat,
    overlapScore,
    pickResponse,
    togglePin,
    addMessage,
    setActiveChat,
    loadState,
    persistState,
    handleSend,
    renderChats,
    renderConversation,
    autoResize,
    state,
    knowledgeBase,
    factPool,
    dialoguePairs
  };
}
