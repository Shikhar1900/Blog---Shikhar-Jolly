const portfolioGrid = document.getElementById("portfolio-grid");
const portfolioFilters = document.getElementById("portfolio-filters");
const portfolioEmpty = document.getElementById("portfolio-empty");

let projects = [];
let activeCategory = "All";

const escapePortfolioHTML = value =>
  String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);

function renderPortfolio() {
  const filtered = projects
    .filter(p => activeCategory === "All" ||
      p.category === activeCategory)
    .sort((a, b) => Number(b.featured) - Number(a.featured));

  portfolioGrid.innerHTML = filtered.map(p => {
    const url = p.articleUrl
      ? escapePortfolioHTML(p.articleUrl)
      : `portfolio-detail.html?slug=${encodeURIComponent(p.slug)}`;

    return `
      <article class="portfolio-card">
        ${p.coverImage ? `
          <a href="${url}">
            <img class="portfolio-card-image"
              src="${escapePortfolioHTML(p.coverImage)}"
              alt="${escapePortfolioHTML(p.title)}"
              loading="lazy">
          </a>
        ` : ""}

        <div class="portfolio-card-content">
          <div class="portfolio-card-meta">
            <span class="portfolio-card-category">
              ${escapePortfolioHTML(p.category)}
            </span>
            ${p.featured ? "<span>FEATURED</span>" : ""}
          </div>

          <h3>${escapePortfolioHTML(p.title)}</h3>

          <p class="portfolio-card-description">
            ${escapePortfolioHTML(p.excerpt)}
          </p>

          <div class="portfolio-card-footer">
            <a class="text-link" href="${url}">
              Explore project ↗
            </a>
            <span class="portfolio-status">
              ${escapePortfolioHTML(p.status)}
            </span>
          </div>
        </div>
      </article>
    `;
  }).join("");

  portfolioEmpty.hidden = filtered.length > 0;
}

function renderPortfolioFilters() {
  const categories = [
    "All",
    ...new Set(projects.map(p => p.category).filter(Boolean))
  ];

  portfolioFilters.innerHTML = categories.map(category => `
    <button class="filter ${category === activeCategory ? "active" : ""}"
      data-filter="${escapePortfolioHTML(category)}">
      ${escapePortfolioHTML(category)}
    </button>
  `).join("");

  portfolioFilters.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.filter;
      renderPortfolioFilters();
      renderPortfolio();
    });
  });
}

async function loadPortfolio() {
  try {
    const response = await fetch("content/Portfolio.json");
    if (!response.ok) throw new Error("Portfolio unavailable");

    const data = await response.json();
    projects = Array.isArray(data.projects) ? data.projects : [];

    renderPortfolioFilters();
    renderPortfolio();
  } catch (error) {
    console.error(error);
    portfolioGrid.innerHTML =
      "<p>Projects could not be loaded. Please try again later.</p>";
  }
}

loadPortfolio();
