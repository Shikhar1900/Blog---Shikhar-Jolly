const caseStudyContainer = document.getElementById("case-study");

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

        if (!slug) throw new Error("Project not specified");

        const response = await fetch("content/Portfolio.json");
        if (!response.ok) throw new Error("Unable to load portfolio data");

        const data = await response.json();
        const project = (data.projects || []).find(item => item.slug === slug);

        if (!project) throw new Error("Project not found");

        document.title = `${project.title || "Project"} | Idea Atlas`;

        const sections = [
            ["Problem", project.problem],
            ["Key Observation", project.observation],
            ["Proposed Solution", project.solution],
            ["User Journey", project.userJourney],
            ["Business Impact", project.businessImpact],
            ["Success Metrics", project.successMetrics]
        ];

        const bodyText = String(project.body || "").trim();
        const isBodyPlaceholder =
            !bodyText ||
            bodyText === "Your complete case-study content in Markdown goes here.";
        const hasSections = sections.some(([, content]) => String(content || "").trim());

        const bodyMarkup = !isBodyPlaceholder
            ? `<article class="case-study-body case-study-copy">${markdown(bodyText)}</article>`
            : hasSections
                ? `<section class="case-study-body">
                    ${sections.map(([heading, content]) => content ? `
                        <article class="case-study-section">
                            <h2>${escapeHTML(heading)}</h2>
                            <div class="case-study-copy">${markdown(content)}</div>
                        </article>
                    ` : "").join("")}
                   </section>`
                : `<section class="case-study-placeholder">
                    <p class="eyebrow">WORK IN PROGRESS</p>
                    <h2>The case study is taking shape.</h2>
                    <p>The project overview is available. The detailed problem exploration, solution and learnings will be added here soon.</p>
                   </section>`;

        caseStudyContainer.innerHTML = `
            <a href="portfolio.html" class="case-study-back">← Back to Portfolio</a>

            <header class="case-study-header">
                <p class="eyebrow">Independent feature proposal / ${escapeHTML(project.category || "Fintech")} / UPI payments</p>
                <h1>${escapeHTML(project.title || "Untitled project")}</h1>
                <p class="case-study-deck">${escapeHTML(project.excerpt || "")}</p>
                <div class="case-study-meta">
                    <span>Product feature proposal</span>
                    <span>UX design</span>
                    <span>Dark-theme wireframes</span>
                    <span>${escapeHTML(project.status || "Concept / Wireframes")}</span>
                </div>
            </header>

            ${project.coverImage ? `
                <img class="case-study-cover"
                     src="${escapeHTML(project.coverImage)}"
                     alt="${escapeHTML(project.title || "Project cover")}">
            ` : `
                <div class="case-study-cover-placeholder">
                    <strong>Hero visual / Figma cover image placeholder</strong>
                    <span>Replace with a selected frame, mockup composition or exported Figma image.</span>
                </div>
            `}

            ${bodyMarkup}
        `;

        // Build a working table of contents from the article headings.
        const articleBody = caseStudyContainer.querySelector(".case-study-body");
        if (articleBody) {
            const headings = [...articleBody.querySelectorAll("h2, h3")];
            if (headings.length) {
                const toc = document.createElement("nav");
                toc.className = "case-study-toc";
                toc.setAttribute("aria-label", "On this page");

                headings.forEach((heading, index) => {
                    heading.id = `case-section-${index + 1}`;
                });

                toc.innerHTML = `
                    <p class="case-study-toc-label">On this page</p>
                    <ol>
                        ${headings.map((heading, index) => `
                            <li class="${heading.tagName.toLowerCase()}">
                                <a href="#case-section-${index + 1}">${escapeHTML(heading.textContent)}</a>
                            </li>
                        `).join("")}
                    </ol>
                `;
                caseStudyContainer.insertBefore(toc, articleBody);
            }
        }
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
