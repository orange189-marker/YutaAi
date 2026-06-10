// Universumpedia — client-side wiki engine.

const content = document.getElementById("content");
const searchInput = document.getElementById("search-input");
const searchResults = document.getElementById("search-results");
const categoryNav = document.getElementById("category-nav");
const sidebar = document.getElementById("sidebar");

const articleByTitle = new Map(
  ARTICLES.map((a) => [a.title.toLowerCase(), a])
);

function slug(title) {
  return encodeURIComponent(title.replace(/ /g, "_"));
}

function unslug(s) {
  return decodeURIComponent(s).replace(/_/g, " ");
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Render the tiny wiki markup: [[Link]], [[Link|label]], '''bold''', ''italic''.
function renderWikiText(text) {
  let html = escapeHtml(text);
  html = html.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, (_, target, label) =>
    wikiLink(target.trim(), label.trim())
  );
  html = html.replace(/\[\[([^\]]+)\]\]/g, (_, target) =>
    wikiLink(target.trim(), target.trim())
  );
  html = html.replace(/'''([^']+)'''/g, "<b>$1</b>");
  html = html.replace(/''([^']+)''/g, "<i>$1</i>");
  return html;
}

function wikiLink(target, label) {
  const exists = articleByTitle.has(target.toLowerCase());
  const cls = exists ? "" : ' class="redlink" title="Article not written yet"';
  return `<a href="#/wiki/${slug(target)}"${cls}>${label}</a>`;
}

function allCategories() {
  const map = new Map();
  for (const a of ARTICLES) {
    for (const c of a.categories) {
      if (!map.has(c)) map.set(c, []);
      map.get(c).push(a);
    }
  }
  return new Map([...map.entries()].sort((x, y) => x[0].localeCompare(y[0])));
}

// ---------- Views ----------

function renderMainPage() {
  const featured = ARTICLES[new Date().getDate() % ARTICLES.length];
  const didYouKnow = [
    "… that light from the <a href='#/wiki/Andromeda_Galaxy'>Andromeda Galaxy</a> left it before modern humans existed?",
    "… that the <a href='#/wiki/Sun'>Sun</a> converts four million tonnes of matter into energy every second?",
    "… that a <a href='#/wiki/Black_Hole'>black hole</a> is fully described by just three numbers?",
    "… that there are statistically more <a href='#/wiki/Exoplanet'>planets</a> than stars in the Milky Way?",
    "… that sunlight reaching <a href='#/wiki/Earth'>Earth</a> today was generated in the Sun's core up to 170,000 years ago?",
  ];

  content.innerHTML = `
    <div class="hero">
      <div class="logo-big">U</div>
      <h1>Welcome to Universumpedia</h1>
      <p>The free encyclopedia of the Universe · ${ARTICLES.length} articles and growing</p>
    </div>
    <div class="main-grid">
      <div class="panel wide">
        <span class="featured-tag">Featured article</span>
        <h2><a href="#/wiki/${slug(featured.title)}">${featured.emblem} ${featured.title}</a></h2>
        <p>${renderWikiText(featured.summary)}</p>
        <p><a href="#/wiki/${slug(featured.title)}">Read the full article →</a></p>
      </div>
      <div class="panel">
        <h2>Did you know…</h2>
        <ul>${didYouKnow.map((d) => `<li>${d}</li>`).join("")}</ul>
      </div>
      <div class="panel">
        <h2>Explore</h2>
        <ul>
          ${ARTICLES.map(
            (a) =>
              `<li>${a.emblem} <a href="#/wiki/${slug(a.title)}">${a.title}</a></li>`
          ).join("")}
        </ul>
      </div>
    </div>
  `;
}

function renderArticle(title) {
  const article = articleByTitle.get(title.toLowerCase());
  if (!article) return renderNotFound(title);

  const infoboxRows = Object.entries(article.infobox || {})
    .map(
      ([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`
    )
    .join("");

  const toc =
    article.sections.length > 1
      ? `<div class="toc">
          <div class="toc-title">Contents</div>
          <ol>${article.sections
            .map(
              (s, i) =>
                `<li><a href="#section-${i}" onclick="document.getElementById('section-${i}').scrollIntoView();return false;">${escapeHtml(s.heading)}</a></li>`
            )
            .join("")}</ol>
        </div>`
      : "";

  const sections = article.sections
    .map(
      (s, i) => `
        <h2 id="section-${i}">${escapeHtml(s.heading)}</h2>
        <p>${renderWikiText(s.text)}</p>`
    )
    .join("");

  const seeAlso = article.seeAlso?.length
    ? `<h2>See also</h2>
       <div class="chip-row">${article.seeAlso
         .map((t) => `<span class="chip">${wikiLink(t, t)}</span>`)
         .join("")}</div>`
    : "";

  const cats = article.categories
    .map((c) => `<a href="#/category/${slug(c)}">${escapeHtml(c)}</a>`)
    .join(" · ");

  content.innerHTML = `
    <h1 class="article-title">${article.emblem} ${escapeHtml(article.title)}</h1>
    <div class="article-sub">From Universumpedia, the free encyclopedia of the Universe</div>
    <div class="article-body">
      <div class="infobox">
        <div class="infobox-title">${escapeHtml(article.title)}</div>
        <div class="infobox-emblem">${article.emblem}</div>
        <table>${infoboxRows}</table>
      </div>
      <p>${renderWikiText(article.summary)}</p>
      ${toc}
      ${sections}
      ${seeAlso}
    </div>
    <div class="article-cats"><b>Categories:</b> ${cats}</div>
  `;
  document.title = `${article.title} — Universumpedia`;
}

function renderNotFound(title) {
  content.innerHTML = `
    <h1 class="article-title">⊘ ${escapeHtml(title)}</h1>
    <div class="article-sub">From Universumpedia, the free encyclopedia of the Universe</div>
    <div class="article-body">
      <p>Universumpedia does not have an article with this exact name yet.
      It may be written in the future — that's how encyclopedias grow.</p>
      <p><a href="#/all">Browse all articles</a> or <a href="#/">return to the main page</a>.</p>
    </div>
  `;
}

function renderAllArticles() {
  const sorted = [...ARTICLES].sort((a, b) => a.title.localeCompare(b.title));
  content.innerHTML = `
    <h1 class="article-title">All articles</h1>
    <div class="article-sub">${sorted.length} articles on Universumpedia</div>
    <ul class="index-list">
      ${sorted
        .map(
          (a) =>
            `<li>${a.emblem} <a href="#/wiki/${slug(a.title)}">${a.title}</a></li>`
        )
        .join("")}
    </ul>
  `;
}

function renderCategories() {
  const cats = allCategories();
  content.innerHTML = `
    <h1 class="article-title">Categories</h1>
    <div class="article-sub">${cats.size} categories on Universumpedia</div>
    ${[...cats.entries()]
      .map(
        ([name, items]) => `
        <div class="cat-block">
          <h2 class="article-body" style="font-size:22px;border-bottom:1px solid var(--border);padding-bottom:6px;">
            <a href="#/category/${slug(name)}">${escapeHtml(name)}</a>
            <span style="font-family:var(--sans);font-size:13px;color:var(--text-dim);"> · ${items.length} article${items.length === 1 ? "" : "s"}</span>
          </h2>
          <ul class="index-list">
            ${items
              .map(
                (a) =>
                  `<li>${a.emblem} <a href="#/wiki/${slug(a.title)}">${a.title}</a></li>`
              )
              .join("")}
          </ul>
        </div>`
      )
      .join("")}
  `;
}

function renderCategory(name) {
  const items = ARTICLES.filter((a) =>
    a.categories.some((c) => c.toLowerCase() === name.toLowerCase())
  );
  content.innerHTML = `
    <h1 class="article-title">Category: ${escapeHtml(name)}</h1>
    <div class="article-sub">${items.length} article${items.length === 1 ? "" : "s"} in this category</div>
    <ul class="index-list">
      ${items
        .map(
          (a) =>
            `<li>${a.emblem} <a href="#/wiki/${slug(a.title)}">${a.title}</a></li>`
        )
        .join("")}
    </ul>
    <p style="margin-top:24px;"><a href="#/categories">← All categories</a></p>
  `;
}

// ---------- Router ----------

function route() {
  const hash = location.hash || "#/";
  document.title = "Universumpedia — The Free Encyclopedia of the Universe";
  window.scrollTo(0, 0);

  if (hash === "#/" || hash === "#") return renderMainPage();
  if (hash === "#/all") return renderAllArticles();
  if (hash === "#/categories") return renderCategories();

  const catMatch = hash.match(/^#\/category\/(.+)$/);
  if (catMatch) return renderCategory(unslug(catMatch[1]));

  const wikiMatch = hash.match(/^#\/wiki\/(.+)$/);
  if (wikiMatch) return renderArticle(unslug(wikiMatch[1]));

  renderMainPage();
}

// ---------- Search ----------

function runSearch(query) {
  const q = query.trim().toLowerCase();
  if (!q) {
    searchResults.classList.add("hidden");
    searchResults.innerHTML = "";
    return;
  }

  const plain = (t) => t.replace(/\[\[([^\]|]+)\|?([^\]]*)\]\]/g, "$2$1").replace(/'''?/g, "");
  const matches = ARTICLES.filter(
    (a) =>
      a.title.toLowerCase().includes(q) ||
      plain(a.summary).toLowerCase().includes(q) ||
      a.sections.some((s) => plain(s.text).toLowerCase().includes(q))
  ).slice(0, 7);

  if (!matches.length) {
    searchResults.innerHTML = `<div class="no-results">No articles match “${escapeHtml(query)}”.</div>`;
  } else {
    searchResults.innerHTML = matches
      .map((a) => {
        const snippet = plain(a.summary).slice(0, 110);
        return `<a href="#/wiki/${slug(a.title)}">${a.emblem} <b>${escapeHtml(a.title)}</b>
          <span class="result-snippet">${escapeHtml(snippet)}…</span></a>`;
      })
      .join("");
  }
  searchResults.classList.remove("hidden");
}

searchInput.addEventListener("input", (e) => runSearch(e.target.value));
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const first = searchResults.querySelector("a");
    if (first) {
      location.hash = first.getAttribute("href");
      searchResults.classList.add("hidden");
      searchInput.blur();
    }
  }
  if (e.key === "Escape") searchResults.classList.add("hidden");
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-wrap")) searchResults.classList.add("hidden");
});
searchResults.addEventListener("click", () => {
  searchResults.classList.add("hidden");
  searchInput.value = "";
});

// ---------- Misc UI ----------

document.getElementById("random-btn").addEventListener("click", () => {
  const pick = ARTICLES[Math.floor(Math.random() * ARTICLES.length)];
  location.hash = `#/wiki/${slug(pick.title)}`;
});

document.getElementById("sidebar-toggle").addEventListener("click", () => {
  if (window.matchMedia("(max-width: 900px)").matches) {
    sidebar.classList.toggle("open");
  } else {
    sidebar.classList.toggle("collapsed");
  }
});

// Close mobile sidebar after navigating.
sidebar.addEventListener("click", (e) => {
  if (e.target.tagName === "A") sidebar.classList.remove("open");
});

// Populate the category sidebar.
categoryNav.innerHTML = [...allCategories().keys()]
  .map((c) => `<a class="nav-link" href="#/category/${slug(c)}">${c}</a>`)
  .join("");

window.addEventListener("hashchange", route);
route();
