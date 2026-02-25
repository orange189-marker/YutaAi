/* ============================================================
   Forma — Notes App
   All data persisted in localStorage.
   ============================================================ */

// ---- DOM refs ----
const notesListEl = document.getElementById('notes-list');
const newNoteBtn = document.getElementById('new-note-btn');
const emptyNewNoteBtn = document.getElementById('empty-new-note');
const searchInput = document.getElementById('search-input');
const sortSelect = document.getElementById('sort-select');
const noteCountEl = document.getElementById('note-count');

const emptyState = document.getElementById('empty-state');
const editorView = document.getElementById('editor-view');
const noteTitleInput = document.getElementById('note-title');
const noteContentInput = document.getElementById('note-content');
const editorDateEl = document.getElementById('editor-date');
const saveIndicator = document.getElementById('save-indicator');
const charCountEl = document.getElementById('char-count');
const wordCountEl = document.getElementById('word-count');

const pinBtn = document.getElementById('pin-btn');
const archiveBtn = document.getElementById('archive-btn');
const duplicateBtn = document.getElementById('duplicate-btn');
const deleteBtn = document.getElementById('delete-btn');

const colorBtn = document.getElementById('color-btn');
const colorDropdown = document.getElementById('color-dropdown');
const colorOptions = document.querySelectorAll('.color-option');

const confirmModal = document.getElementById('confirm-modal');
const modalMessage = document.getElementById('modal-message');
const modalCancel = document.getElementById('modal-cancel');
const modalConfirm = document.getElementById('modal-confirm');

const filterBtns = document.querySelectorAll('.filter-btn');

// ---- State ----
const STORAGE_KEY = 'forma-notes';

const state = {
  notes: [],
  activeNoteId: null,
  filter: 'all',
  searchQuery: '',
  sortBy: 'updated'
};

let saveTimeout = null;

// ---- Color Map ----
const colorMap = {
  default: '#1f2430',
  red: '#7f1d1d',
  orange: '#78350f',
  green: '#14532d',
  blue: '#1e3a5f',
  purple: '#3b0764'
};

// ---- Persistence ----
function loadState() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    const parsed = JSON.parse(stored);
    state.notes = parsed.notes || [];
    state.activeNoteId = parsed.activeNoteId || null;
    state.filter = parsed.filter || 'all';
    state.sortBy = parsed.sortBy || 'updated';
  }
  sortSelect.value = state.sortBy;
  setActiveFilter(state.filter);
  render();
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    notes: state.notes,
    activeNoteId: state.activeNoteId,
    filter: state.filter,
    sortBy: state.sortBy
  }));
}

// ---- Note CRUD ----
function createNote() {
  const note = {
    id: crypto.randomUUID(),
    title: '',
    content: '',
    color: 'default',
    pinned: false,
    archived: false,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  state.notes.unshift(note);
  state.activeNoteId = note.id;
  persist();
  render();
  noteTitleInput.focus();
  return note;
}

function deleteNote(id) {
  state.notes = state.notes.filter(n => n.id !== id);
  if (state.activeNoteId === id) {
    state.activeNoteId = state.notes.length > 0 ? state.notes[0].id : null;
  }
  persist();
  render();
}

function duplicateNote(id) {
  const source = state.notes.find(n => n.id === id);
  if (!source) return;
  const copy = {
    ...source,
    id: crypto.randomUUID(),
    title: source.title ? source.title + ' (copy)' : 'Untitled (copy)',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    pinned: false,
    archived: false
  };
  state.notes.unshift(copy);
  state.activeNoteId = copy.id;
  persist();
  render();
}

function togglePin(id) {
  const note = state.notes.find(n => n.id === id);
  if (note) {
    note.pinned = !note.pinned;
    note.updatedAt = Date.now();
    persist();
    render();
  }
}

function toggleArchive(id) {
  const note = state.notes.find(n => n.id === id);
  if (note) {
    note.archived = !note.archived;
    note.updatedAt = Date.now();
    persist();
    render();
  }
}

function setNoteColor(id, color) {
  const note = state.notes.find(n => n.id === id);
  if (note) {
    note.color = color;
    note.updatedAt = Date.now();
    persist();
    render();
  }
}

function getActiveNote() {
  return state.notes.find(n => n.id === state.activeNoteId) || null;
}

// ---- Filtering & Sorting ----
function getFilteredNotes() {
  let notes = [...state.notes];

  // Filter
  if (state.filter === 'pinned') {
    notes = notes.filter(n => n.pinned && !n.archived);
  } else if (state.filter === 'archived') {
    notes = notes.filter(n => n.archived);
  } else {
    notes = notes.filter(n => !n.archived);
  }

  // Search
  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    notes = notes.filter(n =>
      (n.title && n.title.toLowerCase().includes(q)) ||
      (n.content && n.content.toLowerCase().includes(q))
    );
  }

  // Sort — pinned notes always come first
  notes.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;

    if (state.sortBy === 'updated') {
      return b.updatedAt - a.updatedAt;
    } else if (state.sortBy === 'created') {
      return b.createdAt - a.createdAt;
    } else if (state.sortBy === 'alpha') {
      const titleA = (a.title || 'Untitled').toLowerCase();
      const titleB = (b.title || 'Untitled').toLowerCase();
      return titleA.localeCompare(titleB);
    }
    return 0;
  });

  return notes;
}

// ---- Rendering ----
function render() {
  renderNotesList();
  renderEditor();
  updateNoteCount();
}

function renderNotesList() {
  const notes = getFilteredNotes();
  notesListEl.innerHTML = '';

  if (notes.length === 0) {
    const empty = document.createElement('div');
    empty.style.cssText = 'text-align:center;color:var(--muted);font-size:13px;padding:20px 0;';
    empty.textContent = state.searchQuery ? 'No matching notes.' : 'No notes yet.';
    notesListEl.appendChild(empty);
    return;
  }

  notes.forEach(note => {
    const item = document.createElement('div');
    item.className = 'note-item' +
      (note.id === state.activeNoteId ? ' active' : '') +
      (note.archived ? ' archived' : '');

    // Color bar
    if (note.color && note.color !== 'default') {
      const bar = document.createElement('div');
      bar.className = 'note-item-color';
      bar.style.background = colorMap[note.color] || colorMap.default;
      item.appendChild(bar);
      item.style.paddingLeft = '16px';
    }

    // Header row
    const header = document.createElement('div');
    header.className = 'note-item-header';

    if (note.pinned) {
      const pin = document.createElement('span');
      pin.className = 'note-item-pin';
      pin.textContent = '\u{1F4CC}';
      header.appendChild(pin);
    }

    const title = document.createElement('div');
    title.className = 'note-item-title';
    title.textContent = note.title || 'Untitled';
    header.appendChild(title);
    item.appendChild(header);

    // Preview
    if (note.content) {
      const preview = document.createElement('div');
      preview.className = 'note-item-preview';
      preview.textContent = note.content.slice(0, 120);
      item.appendChild(preview);
    }

    // Date
    const dateEl = document.createElement('div');
    dateEl.className = 'note-item-date';
    dateEl.textContent = formatDate(note.updatedAt);
    item.appendChild(dateEl);

    item.addEventListener('click', () => {
      state.activeNoteId = note.id;
      persist();
      render();
    });

    notesListEl.appendChild(item);
  });
}

function renderEditor() {
  const note = getActiveNote();

  if (!note) {
    emptyState.style.display = '';
    editorView.style.display = 'none';
    return;
  }

  emptyState.style.display = 'none';
  editorView.style.display = '';

  noteTitleInput.value = note.title;
  noteContentInput.value = note.content;
  editorDateEl.textContent = 'Updated ' + formatDate(note.updatedAt);

  // Color dot
  colorBtn.style.background = colorMap[note.color] || colorMap.default;
  colorOptions.forEach(opt => {
    opt.classList.toggle('active', opt.dataset.color === note.color);
  });

  // Pin button state
  pinBtn.classList.toggle('active', note.pinned);

  // Archive button state
  archiveBtn.classList.toggle('active', note.archived);

  updateCounts();
}

function updateCounts() {
  const note = getActiveNote();
  if (!note) return;
  const text = note.content || '';
  charCountEl.textContent = text.length + ' character' + (text.length !== 1 ? 's' : '');
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  wordCountEl.textContent = words + ' word' + (words !== 1 ? 's' : '');
}

function updateNoteCount() {
  const total = state.notes.filter(n => !n.archived).length;
  const archived = state.notes.filter(n => n.archived).length;
  let text = total + ' note' + (total !== 1 ? 's' : '');
  if (archived > 0) {
    text += ' \u00b7 ' + archived + ' archived';
  }
  noteCountEl.textContent = text;
}

// ---- Auto-save ----
function scheduleSave() {
  saveIndicator.textContent = 'Saving...';
  saveIndicator.classList.add('saving');
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    persist();
    saveIndicator.textContent = 'Saved';
    saveIndicator.classList.remove('saving');
    renderNotesList();
  }, 400);
}

function onTitleInput() {
  const note = getActiveNote();
  if (!note) return;
  note.title = noteTitleInput.value;
  note.updatedAt = Date.now();
  scheduleSave();
}

function onContentInput() {
  const note = getActiveNote();
  if (!note) return;
  note.content = noteContentInput.value;
  note.updatedAt = Date.now();
  updateCounts();
  scheduleSave();
}

// ---- Filter ----
function setActiveFilter(filter) {
  state.filter = filter;
  filterBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });
}

// ---- Confirmation Modal ----
function showConfirm(message, onConfirm) {
  modalMessage.textContent = message;
  confirmModal.classList.remove('hidden');

  const cleanup = () => {
    confirmModal.classList.add('hidden');
    modalConfirm.removeEventListener('click', handleConfirm);
    modalCancel.removeEventListener('click', handleCancel);
  };

  const handleConfirm = () => {
    cleanup();
    onConfirm();
  };

  const handleCancel = () => {
    cleanup();
  };

  modalConfirm.addEventListener('click', handleConfirm);
  modalCancel.addEventListener('click', handleCancel);
}

// ---- Utility ----
function formatDate(ts) {
  const d = new Date(ts);
  const now = new Date();
  const diffMs = now - d;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMs / 3600000);
  const diffDay = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return diffMin + ' min ago';
  if (diffHr < 24) return diffHr + 'h ago';
  if (diffDay < 7) return diffDay + 'd ago';

  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
}

// ---- Event Listeners ----

// New note
newNoteBtn.addEventListener('click', createNote);
emptyNewNoteBtn.addEventListener('click', createNote);

// Editor inputs
noteTitleInput.addEventListener('input', onTitleInput);
noteContentInput.addEventListener('input', onContentInput);

// Search
searchInput.addEventListener('input', () => {
  state.searchQuery = searchInput.value;
  renderNotesList();
});

// Sort
sortSelect.addEventListener('change', () => {
  state.sortBy = sortSelect.value;
  persist();
  renderNotesList();
});

// Filter buttons
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    setActiveFilter(btn.dataset.filter);
    persist();
    renderNotesList();
  });
});

// Pin
pinBtn.addEventListener('click', () => {
  if (state.activeNoteId) {
    togglePin(state.activeNoteId);
  }
});

// Archive
archiveBtn.addEventListener('click', () => {
  if (state.activeNoteId) {
    toggleArchive(state.activeNoteId);
  }
});

// Duplicate
duplicateBtn.addEventListener('click', () => {
  if (state.activeNoteId) {
    duplicateNote(state.activeNoteId);
  }
});

// Delete
deleteBtn.addEventListener('click', () => {
  const note = getActiveNote();
  if (!note) return;
  const name = note.title || 'Untitled';
  showConfirm('Delete "' + name + '"? This cannot be undone.', () => {
    deleteNote(note.id);
  });
});

// Color picker
colorBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  colorDropdown.classList.toggle('hidden');
});

colorOptions.forEach(opt => {
  opt.addEventListener('click', (e) => {
    e.stopPropagation();
    if (state.activeNoteId) {
      setNoteColor(state.activeNoteId, opt.dataset.color);
    }
    colorDropdown.classList.add('hidden');
  });
});

// Close color dropdown on outside click
document.addEventListener('click', () => {
  colorDropdown.classList.add('hidden');
});

// Close modal on overlay click
confirmModal.addEventListener('click', (e) => {
  if (e.target === confirmModal) {
    confirmModal.classList.add('hidden');
  }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  const isMod = e.ctrlKey || e.metaKey;

  // Ctrl/Cmd + N — new note
  if (isMod && e.key === 'n') {
    e.preventDefault();
    createNote();
  }

  // Ctrl/Cmd + F — focus search
  if (isMod && e.key === 'f' && document.activeElement !== noteContentInput && document.activeElement !== noteTitleInput) {
    e.preventDefault();
    searchInput.focus();
    searchInput.select();
  }

  // Ctrl/Cmd + D — duplicate
  if (isMod && e.key === 'd' && state.activeNoteId) {
    e.preventDefault();
    duplicateNote(state.activeNoteId);
  }

  // Escape — close modal or color dropdown
  if (e.key === 'Escape') {
    confirmModal.classList.add('hidden');
    colorDropdown.classList.add('hidden');
  }
});

// ---- Init ----
loadState();
