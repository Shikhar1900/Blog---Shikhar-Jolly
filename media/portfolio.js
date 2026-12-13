const portfolioGrid = document.getElementById("portfolio-grid");
const filtersContainer = document.getElementById("portfolio-filters");

let allProjects = [];


// Fetch portfolio data
async function loadPortfolio() {

    try {

        const response = await fetch("content/portfolio.json");

        if (!response.ok) {
            throw new Error("Unable to load portfolio data");
        }

        const data = await response.json();

        allProjects = data.projects || [];

        renderFilters();
        renderProjects(allProjects);

    } catch (error) {

        console.error(error);

        portfolioGrid.innerHTML =
            "<p>Unable to load projects. Please try again later.</p>";

    }
}


// Render category filters
function renderFilters() {

    const categories = [
        ...new Set(
            allProjects.map(project => project.category).filter(Boolean)
        )
    ];

    filtersContainer.innerHTML = `
        <button class="filter-btn active"
                data-category="All">All</button>

        ${categories.map(category => `
            <button class="filter-btn"
                    data-category="${escapeHTML(category)}">
                ${escapeHTML(category)}
            </button>
        `).join("")}
    `;

    filtersContainer.querySelectorAll(".filter-btn")
        .forEach(button => {

            button.addEventListener("click", () => {

                document.querySelectorAll(".filter-btn")
                    .forEach(btn => btn.classList.remove("active"));

                button.classList.add("active");

                const category = button.dataset.category;

                const filteredProjects =
                    category === "All"
                    ? allProjects
                    : allProjects.filter(
                        project => project.category === category
                    );

                renderProjects(filteredProjects);

            });

        });

}


// Render project cards
function renderProjects(projects) {

    if (!projects.length) {

        portfolioGrid.innerHTML =
            "<p>No projects found in this category.</p>";

        return;

    }

    portfolioGrid.innerHTML = projects.map(project => `

        <article class="project-card">

            <a class="project-image-link"
               href="portfolio-detail.html?slug=${encodeURIComponent(project.slug)}">

                <img
                    src="${escapeHTML(project.coverImage || '')}"
                    alt="${escapeHTML(project.title)}"
                    class="project-image"
                    loading="lazy"
                >

            </a>

            <div class="project-content">

                <p class="project-category">
                    ${escapeHTML(project.category || project.type || "Project")}
                </p>

                <h2>${escapeHTML(project.title)}</h2>

                <p class="project-description">
                    ${escapeHTML(project.excerpt || "")}
                </p>

                <a class="project-link"
                   href="portfolio-detail.html?slug=${encodeURIComponent(project.slug)}">
                    Explore Case Study →
                </a>

            </div>

        </article>

    `).join("");

}


// Escape CMS content before inserting it into HTML
function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

}


// Start
loadPortfolio();
