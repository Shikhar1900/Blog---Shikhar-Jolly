const caseStudyContainer =
    document.getElementById("case-study");

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


async function loadCaseStudy() {

    try {

        const params = new URLSearchParams(window.location.search);
        const slug = params.get("slug");

        if (!slug) {
            throw new Error("Project not specified");
        }

        const response = await fetch("content/Portfolio.json");

        if (!response.ok) {
            throw new Error("Unable to load portfolio data");
        }

        const data = await response.json();

        const project = (data.projects || []).find(
            item => item.slug === slug
        );

        if (!project) {
            throw new Error("Project not found");
        }

        document.title = `${project.title} | Idea Atlas`;

        const sections = [
            const articleBody = markdown(project.body || "");

container.innerHTML = `
  <a class="case-study-back" href="portfolio.html">← Back to Portfolio</a>

  <header class="case-study-header">
    <p class="eyebrow">${project.category || ""}</p>
    <h1>${project.title || ""}</h1>
    <p class="case-study-deck">${project.excerpt || ""}</p>
  </header>

  ${project.coverImage ? `
    <img
      class="case-study-cover"
      src="${project.coverImage}"
      alt="${project.title || "Project cover"}"
    >
  ` : ""}

  <article class="case-study-body">
    ${articleBody}
  </article>
`;
        ];

        caseStudyContainer.innerHTML = `

            <a href="portfolio.html" class="back-link">
                ← Back to Portfolio
            </a>

            <section class="case-study-hero">

                <p class="project-category">
                    ${escapeHTML(project.category || project.type || "")}
                </p>

                <h1>${escapeHTML(project.title)}</h1>

                <p class="case-study-excerpt">
                    ${escapeHTML(project.excerpt)}
                </p>

                ${project.coverImage ? `
                    <img
                        src="${escapeHTML(project.coverImage)}"
                        alt="${escapeHTML(project.title)}"
                        class="case-study-image"
                    >
                ` : ""}

            </section>

            <section class="case-study-body">

                ${sections.map(([heading, content]) =>
                    content ? `
                        <article class="case-study-section">

                            <h2>${escapeHTML(heading)}</h2>

                            <div class="case-study-copy">${markdown(content)}</div>

                        </article>
                    ` : ""
                ).join("")}

            </section>

        `;

    } catch (error) {

        console.error(error);

        caseStudyContainer.innerHTML = `
            <h1>Case study unavailable</h1>
            <p>${escapeHTML(error.message)}</p>
            <a href="portfolio.html">Return to Portfolio</a>
        `;

    }

}

loadCaseStudy();
