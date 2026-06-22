/**
 * @jest-environment jsdom
 */

/* ------------------------------------------------------------------
 *  DOM scaffold – mirrors the elements app.js grabs at load time
 * ----------------------------------------------------------------*/
function setupDOM() {
  document.body.innerHTML = `
    <section id="conversation"></section>
    <div id="chat-list"></div>
    <div id="pinned-chats"></div>
    <button id="send"></button>
    <textarea id="message-input"></textarea>
    <button id="new-chat"></button>
    <div id="chat-title"></div>
    <select id="model-select">
      <option value="yuta-0.01">Yuta-0.01</option>
      <option value="yuta-0.01-curious">Curious</option>
      <option value="yuta-0.01-terse">Terse</option>
    </select>
    <select id="memory-select">
      <option value="focused">Focused</option>
      <option value="chatty">Chatty</option>
      <option value="facts">Fact-heavy</option>
    </select>
  `;
}

/* ------------------------------------------------------------------
 *  Stub crypto.randomUUID (jsdom doesn't provide it)
 * ----------------------------------------------------------------*/
let uuidCounter = 0;
Object.defineProperty(globalThis, 'crypto', {
  value: {
    randomUUID: () => `uuid-${++uuidCounter}`
  },
  writable: true
});

/* ------------------------------------------------------------------
 *  Stub localStorage
 * ----------------------------------------------------------------*/
const store = {};
const localStorageMock = {
  getItem: jest.fn((key) => store[key] ?? null),
  setItem: jest.fn((key, val) => { store[key] = val; }),
  removeItem: jest.fn((key) => { delete store[key]; }),
  clear: jest.fn(() => { Object.keys(store).forEach((k) => delete store[k]); })
};
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

/* ------------------------------------------------------------------
 *  Load module (runs the script in the jsdom context)
 * ----------------------------------------------------------------*/
let mod;

beforeAll(() => {
  setupDOM();
  mod = require('./app');
});

afterEach(() => {
  // Reset shared state between tests
  mod.state.chats = [];
  mod.state.activeChatId = null;
  localStorageMock.getItem.mockClear();
  localStorageMock.setItem.mockClear();
  uuidCounter = 0;
});

/* ==================================================================
 *  createChat
 * ================================================================*/
describe('createChat', () => {
  test('returns object with expected shape and defaults', () => {
    const chat = mod.createChat('My chat');
    expect(chat).toEqual(expect.objectContaining({
      title: 'My chat',
      pinned: false,
      model: 'yuta-0.01',
      memory: 'focused',
      messages: []
    }));
    expect(typeof chat.id).toBe('string');
  });

  test('uses "New chat" as default title', () => {
    const chat = mod.createChat();
    expect(chat.title).toBe('New chat');
  });

  test('generates unique ids', () => {
    const a = mod.createChat();
    const b = mod.createChat();
    expect(a.id).not.toBe(b.id);
  });
});

/* ==================================================================
 *  overlapScore
 * ================================================================*/
describe('overlapScore', () => {
  test('returns 1 when all keywords match', () => {
    expect(mod.overlapScore('hello hi hey', ['hello', 'hi', 'hey'])).toBe(1);
  });

  test('returns 0 when no keywords match', () => {
    expect(mod.overlapScore('something else', ['hello', 'hi'])).toBe(0);
  });

  test('returns partial score for partial matches', () => {
    expect(mod.overlapScore('hello world', ['hello', 'hi'])).toBe(0.5);
  });

  test('is case-insensitive', () => {
    expect(mod.overlapScore('HELLO HI', ['hello', 'hi'])).toBe(1);
  });

  test('handles empty input gracefully', () => {
    expect(mod.overlapScore('', ['hello'])).toBe(0);
  });

  test('handles empty keywords array', () => {
    expect(mod.overlapScore('hello', [])).toBe(0);
  });

  test('ignores punctuation in input', () => {
    expect(mod.overlapScore('hello! hi?', ['hello', 'hi'])).toBe(1);
  });

  test('does not double-count duplicate tokens in input', () => {
    expect(mod.overlapScore('hello hello hello', ['hello', 'hi'])).toBe(0.5);
  });
});

/* ==================================================================
 *  pickResponse
 * ================================================================*/
describe('pickResponse', () => {
  test('returns a knowledge-base response for keyword matches', () => {
    const resp = mod.pickResponse('hello', 'yuta-0.01', 'focused');
    const possible = mod.knowledgeBase[0].responses;
    expect(possible).toContain(resp);
  });

  test('falls back to dialogue pair when no keyword matches', () => {
    const resp = mod.pickResponse('Tell me a fun fact about Yuta', 'yuta-0.01', 'focused');
    expect(typeof resp).toBe('string');
    expect(resp.length).toBeGreaterThan(0);
  });

  test('returns fallback with fact pool snippets for unknown prompts', () => {
    const resp = mod.pickResponse('xyzzy42 nonsense', 'yuta-0.01', 'focused');
    expect(typeof resp).toBe('string');
    expect(resp.length).toBeGreaterThan(0);
  });

  test('chatty memory style appends riffing phrase', () => {
    const resp = mod.pickResponse('xyzzy42 nonsense', 'yuta-0.01', 'chatty');
    expect(resp).toContain('riffing');
  });

  test('facts memory style appends fact-heavy phrase', () => {
    const resp = mod.pickResponse('xyzzy42 nonsense', 'yuta-0.01', 'facts');
    expect(resp).toContain('fact-heavy');
  });

  test('curious model flavor prepends curious prefix', () => {
    const resp = mod.pickResponse('xyzzy42 nonsense', 'yuta-0.01-curious', 'focused');
    expect(resp).toMatch(/^Curious mode speaking/);
  });

  test('terse model flavor rewrites prefix to "Quick hits:"', () => {
    const resp = mod.pickResponse('xyzzy42 nonsense', 'yuta-0.01-terse', 'focused');
    expect(resp).toMatch(/^Quick hits:/);
  });

  test('curious + chatty combines both modifiers', () => {
    const resp = mod.pickResponse('xyzzy42 nonsense', 'yuta-0.01-curious', 'chatty');
    expect(resp).toMatch(/^Curious mode speaking/);
    expect(resp).toContain('riffing');
  });

  test('picks best match when multiple keyword groups match', () => {
    // "hello" matches the greeting entry, "help" matches the help entry
    // If both keywords are present, the one with higher overlap wins
    const resp = mod.pickResponse('hello', 'yuta-0.01', 'focused');
    const greetingResponses = mod.knowledgeBase[0].responses;
    expect(greetingResponses).toContain(resp);
  });
});

/* ==================================================================
 *  togglePin
 * ================================================================*/
describe('togglePin', () => {
  test('pins an unpinned chat', () => {
    const chat = mod.createChat('Test');
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    expect(chat.pinned).toBe(false);
    mod.togglePin(chat.id);
    expect(chat.pinned).toBe(true);
  });

  test('unpins a pinned chat', () => {
    const chat = mod.createChat('Test');
    chat.pinned = true;
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    mod.togglePin(chat.id);
    expect(chat.pinned).toBe(false);
  });

  test('does nothing for non-existent id', () => {
    const chat = mod.createChat('Test');
    mod.state.chats = [chat];
    mod.togglePin('does-not-exist');
    expect(chat.pinned).toBe(false);
  });
});

/* ==================================================================
 *  addMessage
 * ================================================================*/
describe('addMessage', () => {
  test('appends a message to the active chat', () => {
    const chat = mod.createChat('Chat');
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    mod.addMessage('user', 'Hi there');
    expect(chat.messages).toHaveLength(1);
    expect(chat.messages[0]).toEqual({ role: 'user', content: 'Hi there' });
  });

  test('updates title to first user message (truncated to 32 chars)', () => {
    const chat = mod.createChat('Default');
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    const longMsg = 'A'.repeat(50);
    mod.addMessage('user', longMsg);
    expect(chat.title).toBe('A'.repeat(32));
  });

  test('does not update title after the first message', () => {
    const chat = mod.createChat('Default');
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    mod.addMessage('user', 'First');
    mod.addMessage('user', 'Second');
    expect(chat.title).toBe('First');
  });

  test('does not update title for first AI message', () => {
    const chat = mod.createChat('Default');
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    mod.addMessage('ai', 'Bot says hi');
    expect(chat.title).toBe('Default');
  });

  test('does nothing when no active chat', () => {
    mod.state.chats = [];
    mod.state.activeChatId = null;
    expect(() => mod.addMessage('user', 'test')).not.toThrow();
  });
});

/* ==================================================================
 *  setActiveChat
 * ================================================================*/
describe('setActiveChat', () => {
  test('sets activeChatId and syncs model/memory selects', () => {
    const chat = mod.createChat('Chat A');
    chat.model = 'yuta-0.01-curious';
    chat.memory = 'chatty';
    mod.state.chats = [chat];
    mod.setActiveChat(chat.id);
    expect(mod.state.activeChatId).toBe(chat.id);
    expect(document.getElementById('model-select').value).toBe('yuta-0.01-curious');
    expect(document.getElementById('memory-select').value).toBe('chatty');
    expect(document.getElementById('chat-title').textContent).toBe('Chat A');
  });

  test('handles non-existent id gracefully', () => {
    mod.state.chats = [];
    expect(() => mod.setActiveChat('nope')).not.toThrow();
  });
});

/* ==================================================================
 *  persistState / loadState
 * ================================================================*/
describe('persistState', () => {
  test('serializes state to localStorage', () => {
    const chat = mod.createChat('Persist me');
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    mod.persistState();
    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'fauer-state',
      JSON.stringify(mod.state)
    );
  });
});

describe('loadState', () => {
  test('creates default chat when localStorage is empty', () => {
    localStorageMock.getItem.mockReturnValueOnce(null);
    mod.loadState();
    expect(mod.state.chats.length).toBeGreaterThanOrEqual(1);
    expect(mod.state.activeChatId).toBeTruthy();
  });

  test('restores state from localStorage', () => {
    const savedChat = { id: 'saved-1', title: 'Saved', pinned: false, model: 'yuta-0.01', memory: 'focused', messages: [{ role: 'user', content: 'hello' }] };
    const savedState = { chats: [savedChat], activeChatId: 'saved-1' };
    localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(savedState));
    mod.loadState();
    expect(mod.state.chats).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: 'saved-1', title: 'Saved' })
    ]));
  });
});

/* ==================================================================
 *  renderChats
 * ================================================================*/
describe('renderChats', () => {
  test('renders pinned chats into #pinned-chats', () => {
    const pinnedChat = mod.createChat('Pinned');
    pinnedChat.pinned = true;
    const regularChat = mod.createChat('Regular');
    mod.state.chats = [pinnedChat, regularChat];
    mod.state.activeChatId = regularChat.id;
    mod.renderChats();
    const pinnedEl = document.getElementById('pinned-chats');
    const chatListEl = document.getElementById('chat-list');
    expect(pinnedEl.children.length).toBe(1);
    expect(chatListEl.children.length).toBe(1);
    expect(pinnedEl.querySelector('.chat-name').textContent).toBe('Pinned');
  });

  test('marks active chat with .active class', () => {
    const chat = mod.createChat('Active');
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    mod.renderChats();
    const item = document.querySelector('.chat-item.active');
    expect(item).not.toBeNull();
  });

  test('pin button shows ★ for pinned and ☆ for unpinned', () => {
    const pinned = mod.createChat('P');
    pinned.pinned = true;
    const unpinned = mod.createChat('U');
    mod.state.chats = [pinned, unpinned];
    mod.state.activeChatId = pinned.id;
    mod.renderChats();
    const buttons = document.querySelectorAll('.pin-btn');
    const texts = Array.from(buttons).map((b) => b.innerHTML);
    expect(texts).toContain('★');
    expect(texts).toContain('☆');
  });
});

/* ==================================================================
 *  renderConversation
 * ================================================================*/
describe('renderConversation', () => {
  test('renders messages as .message bubbles', () => {
    const chat = mod.createChat('Chat');
    chat.messages = [
      { role: 'user', content: 'Hello' },
      { role: 'ai', content: 'Hi!' }
    ];
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    mod.renderConversation();
    const conv = document.getElementById('conversation');
    expect(conv.children.length).toBe(2);
    expect(conv.children[0].classList.contains('user')).toBe(true);
    expect(conv.children[1].classList.contains('ai')).toBe(true);
  });

  test('clears conversation area when no active chat', () => {
    mod.state.chats = [];
    mod.state.activeChatId = null;
    mod.renderConversation();
    const conv = document.getElementById('conversation');
    expect(conv.children.length).toBe(0);
  });
});

/* ==================================================================
 *  handleSend
 * ================================================================*/
describe('handleSend', () => {
  test('does nothing when input is empty', () => {
    const chat = mod.createChat('Chat');
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    document.getElementById('message-input').value = '   ';
    mod.handleSend();
    expect(chat.messages).toHaveLength(0);
  });

  test('adds user message and clears input', () => {
    const chat = mod.createChat('Chat');
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    document.getElementById('model-select').value = 'yuta-0.01';
    document.getElementById('memory-select').value = 'focused';
    document.getElementById('message-input').value = 'hello';
    mod.handleSend();
    expect(chat.messages).toHaveLength(1);
    expect(chat.messages[0]).toEqual({ role: 'user', content: 'hello' });
    expect(document.getElementById('message-input').value).toBe('');
  });

  test('schedules an AI response via setTimeout', () => {
    jest.useFakeTimers();
    const chat = mod.createChat('Chat');
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    document.getElementById('model-select').value = 'yuta-0.01';
    document.getElementById('memory-select').value = 'focused';
    document.getElementById('message-input').value = 'hello';
    mod.handleSend();
    expect(chat.messages).toHaveLength(1);
    jest.advanceTimersByTime(200);
    expect(chat.messages).toHaveLength(2);
    expect(chat.messages[1].role).toBe('ai');
    jest.useRealTimers();
  });
});

/* ==================================================================
 *  knowledgeBase / factPool / dialoguePairs integrity
 * ================================================================*/
describe('data integrity', () => {
  test('knowledgeBase entries all have keywords and responses arrays', () => {
    mod.knowledgeBase.forEach((entry) => {
      expect(Array.isArray(entry.keywords)).toBe(true);
      expect(entry.keywords.length).toBeGreaterThan(0);
      expect(Array.isArray(entry.responses)).toBe(true);
      expect(entry.responses.length).toBeGreaterThan(0);
    });
  });

  test('factPool contains at least one fact', () => {
    expect(mod.factPool.length).toBeGreaterThan(0);
    mod.factPool.forEach((f) => expect(typeof f).toBe('string'));
  });

  test('dialoguePairs are [question, answer] tuples', () => {
    expect(mod.dialoguePairs.length).toBeGreaterThan(0);
    mod.dialoguePairs.forEach((pair) => {
      expect(pair).toHaveLength(2);
      expect(typeof pair[0]).toBe('string');
      expect(typeof pair[1]).toBe('string');
    });
  });
});

/* ==================================================================
 *  autoResize
 * ================================================================*/
describe('autoResize', () => {
  test('sets textarea height based on scrollHeight', () => {
    const ta = document.getElementById('message-input');
    ta.value = 'line\nline\nline';
    mod.autoResize();
    expect(ta.style.height).toBeDefined();
  });
});

/* ==================================================================
 *  Event listener integration
 * ================================================================*/
describe('event listeners', () => {
  test('new-chat button creates and activates a new chat', () => {
    const chat = mod.createChat('Existing');
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    const btn = document.getElementById('new-chat');
    btn.click();
    expect(mod.state.chats.length).toBe(2);
    expect(mod.state.activeChatId).not.toBe(chat.id);
    expect(mod.state.chats[0].title).toBe('New chat');
  });

  test('Enter key in textarea triggers handleSend', () => {
    const chat = mod.createChat('Chat');
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    const ta = document.getElementById('message-input');
    ta.value = 'typed message';
    const event = new KeyboardEvent('keydown', { key: 'Enter', shiftKey: false, bubbles: true });
    event.preventDefault = jest.fn();
    ta.dispatchEvent(event);
    expect(chat.messages.length).toBe(1);
    expect(chat.messages[0].content).toBe('typed message');
  });

  test('Shift+Enter does not trigger send', () => {
    const chat = mod.createChat('Chat');
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    const ta = document.getElementById('message-input');
    ta.value = 'typed message';
    const event = new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true, bubbles: true });
    ta.dispatchEvent(event);
    expect(chat.messages.length).toBe(0);
  });

  test('model-select change updates active chat model', () => {
    const chat = mod.createChat('Chat');
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    const sel = document.getElementById('model-select');
    sel.value = 'yuta-0.01-curious';
    sel.dispatchEvent(new Event('change'));
    expect(chat.model).toBe('yuta-0.01-curious');
  });

  test('memory-select change updates active chat memory', () => {
    const chat = mod.createChat('Chat');
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    const sel = document.getElementById('memory-select');
    sel.value = 'chatty';
    sel.dispatchEvent(new Event('change'));
    expect(chat.memory).toBe('chatty');
  });

  test('pin button click toggles pin via event propagation', () => {
    const chat = mod.createChat('Test');
    mod.state.chats = [chat];
    mod.state.activeChatId = chat.id;
    mod.renderChats();
    const pinBtn = document.querySelector('.pin-btn');
    pinBtn.click();
    expect(chat.pinned).toBe(true);
  });

  test('chat item click sets it as active', () => {
    const chatA = mod.createChat('A');
    const chatB = mod.createChat('B');
    mod.state.chats = [chatA, chatB];
    mod.state.activeChatId = chatA.id;
    mod.renderChats();
    const items = document.querySelectorAll('.chat-item');
    items[1].click();
    expect(mod.state.activeChatId).toBe(chatB.id);
  });
});
