"use strict";

const EARTH_RADIUS_KM = 6371;
const EARTH_MU_KM3_S2 = 398600.4418;
const API_URL = "https://api.spaceflightnewsapi.net/v4/articles/?limit=9";

const modules = [
  { id: "orbits", number: "01", title: "Orbital mechanics", level: "Beginner", summary: "Build intuition for orbits, velocity, inclination, and mission constraints.", topics: ["Circular and elliptical orbits", "Orbital period and velocity", "Inclination and common orbit types"], url: "https://science.nasa.gov/learn/basics-of-space-flight/chapter3-3/" },
  { id: "eps", number: "02", title: "Electrical power systems", level: "Intermediate", summary: "See how solar generation, energy storage, and power budgets fit together.", topics: ["Power budgets and load profiles", "Solar arrays and energy storage", "Power distribution and safe margins"], url: "https://www.nasa.gov/smallsat-institute/sst-soa/power-subsystems/" },
  { id: "adcs", number: "03", title: "Attitude & control", level: "Intermediate", summary: "Explore how a spacecraft senses and changes the direction it points.", topics: ["Reference frames and pointing", "Sensors and actuators", "Control modes and operations"], url: "https://www.nasa.gov/smallsat-institute/sst-soa/guidance-navigation-and-control/" },
  { id: "obdh", number: "04", title: "Onboard computing", level: "Intermediate", summary: "Understand flight computers, data handling, interfaces, and fault response.", topics: ["Flight software responsibilities", "Data buses and telemetry", "Watchdogs and fault management"], url: "https://www.nasa.gov/smallsat-institute/sst-soa/small-spacecraft-avionics/" },
  { id: "comms", number: "05", title: "Communications", level: "Advanced", summary: "Follow the link between spacecraft radios, antennas, and ground stations.", topics: ["Link budgets and margins", "Frequency bands and licensing context", "Ground operations and data flow"], url: "https://www.nasa.gov/smallsat-institute/sst-soa/soa-communications/" },
  { id: "structures", number: "06", title: "Structures & environment", level: "Advanced", summary: "Map launch loads, thermal conditions, and verification into a design.", topics: ["Launch and deployment environments", "Thermal balance and materials", "Verification planning and review"], url: "https://www.nasa.gov/smallsat-institute/sst-soa/structures-materials/" }
];

const sampleArticles = [
  { title: "Explore NASA’s science and mission updates", summary: "Visit NASA for mission updates, science features, and information about current spaceflight programs.", news_site: "NASA", published_at: "", url: "https://www.nasa.gov/news/" },
  { title: "Follow European space missions and research", summary: "ESA publishes mission news and research updates across Earth observation, exploration, science, and technology.", news_site: "ESA", published_at: "", url: "https://www.esa.int/Newsroom" }
];

const state = { articles: [], level: "All" };
const byId = (id) => document.getElementById(id);

function safeHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

function dateLabel(value) {
  if (!value) return "RESOURCE";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "SPACEFLIGHT";
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
}

function makeElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function showView(viewName) {
  const view = byId("view-" + viewName);
  if (!view) return;
  document.querySelectorAll(".view").forEach((section) => {
    const active = section === view;
    section.classList.toggle("is-visible", active);
    section.hidden = !active;
  });
  document.querySelectorAll("[data-view]").forEach((control) => {
    if (control.classList.contains("nav-item")) {
      control.classList.toggle("is-active", control.dataset.view === viewName);
      control.setAttribute("aria-current", control.dataset.view === viewName ? "page" : "false");
    }
  });
  const title = { overview: "Overview", news: "Space news", learn: "Learning paths", tools: "Mission tools" }[viewName] || "Overview";
  byId("page-crumb").textContent = title;
  if (location.hash !== "#" + viewName) history.replaceState(null, "", "#" + viewName);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function articleCard(article) {
  const card = makeElement("article", "news-card");
  const imageUrl = safeHttpUrl(article.image_url || article.featured_image || "");
  if (imageUrl) {
    const image = makeElement("img", "news-image");
    image.src = imageUrl;
    image.alt = "";
    image.loading = "lazy";
    image.referrerPolicy = "no-referrer";
    image.addEventListener("error", () => image.replaceWith(makeElement("div", "news-image-placeholder")));
    card.append(image);
  } else {
    card.append(makeElement("div", "news-image-placeholder"));
  }
  const content = makeElement("div", "news-content");
  const meta = makeElement("div", "news-meta");
  meta.append(makeElement("span", "news-source", article.news_site || article.source || "Spaceflight"));
  meta.append(makeElement("span", "", dateLabel(article.published_at)));
  const heading = makeElement("h3", "", article.title || "Spaceflight update");
  const summary = makeElement("p", "", article.summary || article.news_site || "Open the original publisher for the full story.");
  const url = safeHttpUrl(article.url);
  content.append(meta, heading, summary);
  if (url) {
    const link = makeElement("a", "news-open", "Read from publisher ↗");
    link.href = url;
    link.target = "_blank";
    link.rel = "noreferrer";
    content.append(link);
  }
  card.append(content);
  return card;
}

function visibleArticles(query) {
  const normalized = (query || "").trim().toLowerCase();
  return state.articles.filter((item) => {
    const text = [item.title, item.summary, item.news_site].filter(Boolean).join(" ").toLowerCase();
    return !normalized || text.includes(normalized);
  });
}

function renderNews(query) {
  const grid = byId("news-grid");
  const overview = byId("overview-news");
  const articles = visibleArticles(query);
  grid.replaceChildren();
  if (!articles.length) {
    grid.append(makeElement("div", "empty-state", "No headlines match that search. Try another term."));
  } else {
    articles.forEach((article) => grid.append(articleCard(article)));
  }
  overview.replaceChildren();
  articles.slice(0, 3).forEach((article) => {
    const row = makeElement("div", "compact-row");
    row.append(makeElement("span", "compact-time", dateLabel(article.published_at)));
    const title = makeElement("a", "compact-story", article.title || "Spaceflight update");
    title.href = safeHttpUrl(article.url) || "https://www.nasa.gov/news/";
    title.target = "_blank";
    title.rel = "noreferrer";
    row.append(title, makeElement("span", "compact-source", article.news_site || "Spaceflight"));
    overview.append(row);
  });
  byId("news-count").textContent = String(state.articles.length).padStart(2, "0");
  byId("stat-articles").textContent = String(state.articles.length).padStart(2, "0");
}

async function loadNews() {
  const status = byId("feed-status");
  status.textContent = "Connecting to the Spaceflight News API…";
  byId("refresh-news").disabled = true;
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(API_URL, { signal: controller.signal, headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error("News feed returned " + response.status);
    const payload = await response.json();
    const articles = Array.isArray(payload.results) ? payload.results : [];
    state.articles = articles.filter((article) => safeHttpUrl(article.url) && article.title).slice(0, 9);
    if (!state.articles.length) throw new Error("No articles were returned");
    status.textContent = "Showing " + state.articles.length + " recent headlines. Select a story to visit its publisher.";
  } catch {
    state.articles = sampleArticles;
    status.textContent = "Live feed unavailable. Here are trusted agency links; retry when the service is back.";
  } finally {
    window.clearTimeout(timeout);
    byId("refresh-news").disabled = false;
    renderNews(byId("news-search").value);
  }
}

function renderModules(query) {
  const grid = byId("module-grid");
  const search = (query || "").trim().toLowerCase();
  const visible = modules.filter((module) => {
    const levelMatches = state.level === "All" || module.level === state.level;
    const searchMatches = [module.title, module.summary, module.level, module.topics.join(" ")].join(" ").toLowerCase().includes(search);
    return levelMatches && searchMatches;
  });
  grid.replaceChildren();
  if (!visible.length) {
    grid.append(makeElement("div", "empty-state", "No learning modules match those filters."));
    return;
  }
  visible.forEach((module) => {
    const card = makeElement("article", "module-card");
    card.dataset.level = module.level;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", "Open " + module.title + " module");
    card.append(makeElement("span", "module-index", "MODULE " + module.number));
    card.append(makeElement("span", "module-level", module.level));
    card.append(makeElement("h3", "", module.title));
    card.append(makeElement("p", "", module.summary));
    card.append(makeElement("span", "module-cta", "↗"));
    card.addEventListener("click", () => openModule(module.id));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openModule(module.id);
      }
    });
    grid.append(card);
  });
}

function openModule(moduleId) {
  const module = modules.find((item) => item.id === moduleId);
  if (!module) return;
  byId("dialog-level").textContent = "MODULE " + module.number + " / " + module.level.toUpperCase();
  byId("dialog-title").textContent = module.title;
  byId("dialog-summary").textContent = module.summary;
  const topics = byId("dialog-topics");
  topics.replaceChildren();
  module.topics.forEach((topic) => topics.append(makeElement("li", "", topic)));
  byId("dialog-link").href = module.url;
  byId("module-dialog").showModal();
}

function calculateOrbit(altitudeKm) {
  const radius = EARTH_RADIUS_KM + altitudeKm;
  const speed = Math.sqrt(EARTH_MU_KM3_S2 / radius);
  const periodMinutes = (2 * Math.PI * Math.sqrt((radius ** 3) / EARTH_MU_KM3_S2)) / 60;
  return { radius, speed, periodMinutes, revolutionsPerDay: 1440 / periodMinutes };
}

function updateOrbit() {
  const altitude = Number(byId("altitude").value);
  if (!Number.isFinite(altitude) || altitude < 100 || altitude > 100000) return;
  const result = calculateOrbit(altitude);
  byId("result-velocity").textContent = result.speed.toFixed(2);
  byId("result-radius").textContent = result.radius.toLocaleString(undefined, { maximumFractionDigits: 0 }) + " km";
  byId("result-period").textContent = result.periodMinutes.toFixed(1) + " min";
  byId("result-revs").textContent = result.revolutionsPerDay.toFixed(2);
}

document.querySelectorAll("[data-view]").forEach((control) => {
  control.addEventListener("click", () => showView(control.dataset.view));
});
document.querySelectorAll("[data-view-link]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    showView(link.dataset.viewLink);
  });
});
document.querySelectorAll(".filter-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    state.level = chip.dataset.level;
    document.querySelectorAll(".filter-chip").forEach((item) => item.classList.toggle("is-selected", item === chip));
    renderModules(byId("module-search").value);
  });
});
byId("module-search").addEventListener("input", (event) => renderModules(event.target.value));
byId("news-search").addEventListener("input", (event) => renderNews(event.target.value));
byId("refresh-news").addEventListener("click", loadNews);
byId("orbit-form").addEventListener("submit", (event) => {
  event.preventDefault();
  updateOrbit();
});
byId("altitude").addEventListener("input", (event) => {
  byId("altitude-range").value = event.target.value;
  updateOrbit();
});
byId("altitude-range").addEventListener("input", (event) => {
  byId("altitude").value = event.target.value;
  updateOrbit();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName) && !byId("module-dialog").open) {
    event.preventDefault();
    const activeView = document.querySelector(".view.is-visible")?.id;
    const search = activeView === "view-news" ? byId("news-search") : activeView === "view-learn" ? byId("module-search") : null;
    search?.focus();
  }
});

const initialView = location.hash.slice(1);
showView(["overview", "news", "learn", "tools"].includes(initialView) ? initialView : "overview");
renderModules("");
updateOrbit();
loadNews();

