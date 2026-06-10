# YutaAi — Fauer Playground

A lightweight, fully client-side chat playground for the Yuta-0.01 model. Spin up new chats, pin threads, and switch between personas without relying on any external APIs.

## Getting started
1. Open `index.html` in your browser.
2. Use **New chat** to create threads, pin important ones, and pick a model flavor (default, Curious, or Terse).
3. Chat with **Yuta-0.01**; responses draw from built-in dialogue snippets and fact notes stored locally.

Everything runs offline in the browser, including chat state persisted in `localStorage`.

## Universumpedia

The repo also hosts **Universumpedia** (`universumpedia/`), a dark-themed, fully client-side encyclopedia of the Universe in the spirit of Wikipedia.

1. Open `universumpedia/index.html` in your browser.
2. Browse the starter articles (Universe, Big Bang, Milky Way, Black Hole, and more), use the live search, jump to a random article, or explore by category.
3. Add new articles by appending entries to `universumpedia/articles.js` — internal links use `[[Article Title]]` wiki syntax.
