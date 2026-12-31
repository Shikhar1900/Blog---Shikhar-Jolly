const caseStudyContainer = document.getElementById("case-study");

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

// A small, self-contained Markdown renderer for the case-study page.
// Keeping it here avoids depending on another page's script implementation.
function renderCaseStudyMarkdown(markdownText) {
  const inline = value => {
    let s = escapeHTML(value);
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g,
      '<figure class="case-study-image"><img src="$2" alt="$1" loading="lazy"></figure>');
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*(.+?)\*/g, "<em>$1</em>");
    return s;
  };

  const lines = String(markdownText || "").split(/\r?\n/);
  const out = [];
  let paragraph = [], list = [], listTag = "", quote = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      out.push("<p>" + paragraph.map(inline).join("<br>") + "</p>");
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      out.push("<" + listTag + ">" + list.map(item => "<li>" + inline(item) + "</li>").join("") + "</" + listTag + ">");
      list = []; listTag = "";
    }
  };
  const flushQuote = () => {
    if (quote.length) {
      out.push("<blockquote><p>" + quote.map(inline).join("<br>") + "</p></blockquote>");
      quote = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) { flushParagraph(); flushList(); flushQuote(); continue; }
    if (line.startsWith("> ")) { flushParagraph(); flushList(); quote.push(line.slice(2)); continue; }
    flushQuote();
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph(); flushList();
      const level = heading[1].length;
      out.push("<h" + level + ">" + inline(heading[2]) + "</h" + level + ">");
      continue;
    }
    const ordered = line.match(/^\d+[.)]\s+(.+)$/);
    const unordered = line.match(/^[-*]\s+(.+)$/);
    if (ordered || unordered) {
      flushParagraph();
      const tag = ordered ? "ol" : "ul";
      if (listTag && listTag !== tag) flushList();
      listTag = tag; list.push((ordered || unordered)[1]); continue;
    }
    flushList(); paragraph.push(line);
  }
  flushParagraph(); flushList(); flushQuote();
  return out.join("\n");
}

async function loadCaseStudy() {
  try {
    if (!caseStudyContainer) throw new Error("Case-study page container is missing.");

    const params = new URLSearchParams(window.location.search);
    const requestedSlug = params.get("slug");
    if (!requestedSlug) throw new Error("Project not specified.");

    const response = await fetch("./content/Portfolio.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("Portfolio data could not be loaded (" + response.status + ").");

    const data = await response.json();
    const projects = Array.isArray(data.projects) ? data.projects : [];
    const aliases = {
      "google-pay-post-payment-notes": "upi-contextual-payment-notes",
      "google-pay-post-payment-notes-case-study": "upi-contextual-payment-notes",
      "upi-post-payment-notes": "upi-contextual-payment-notes"
    };
    const slug = aliases[requestedSlug] || requestedSlug;
    const project = projects.find(item => item.slug === slug);
    if (!project) throw new Error("Project not found for slug: " + requestedSlug);

    document.title = (project.title || "Project") + " | Idea Atlas";
    const bodyText = String(project.body || "").trim();
    const sections = [
      ["Problem", project.problem], ["Key Observation", project.observation],
      ["Proposed Solution", project.solution], ["User Journey", project.userJourney],
      ["Business Impact", project.businessImpact], ["Success Metrics", project.successMetrics]
    ];
    const hasSections = sections.some(([, value]) => String(value || "").trim());
    const bodyMarkup = bodyText
      ? '<article class="case-study-body case-study-copy">' + renderCaseStudyMarkdown(bodyText) + "</article>"
      : hasSections
        ? '<section class="case-study-body">' + sections.map(([heading, value]) => value
            ? '<article class="case-study-section"><h2>' + escapeHTML(heading) + '</h2><div class="case-study-copy">' + renderCaseStudyMarkdown(value) + "</div></article>" : "").join("") + "</section>"
        : '<section class="case-study-placeholder"><p class="eyebrow">WORK IN PROGRESS</p><h2>The case study is taking shape.</h2><p>The project overview is available. The detailed exploration will be added here soon.</p></section>';

    caseStudyContainer.innerHTML = `
      <a href="portfolio.html" class="case-study-back">← Back to Portfolio</a>
      <header class="case-study-header">
        <p class="eyebrow">Independent feature proposal / ${escapeHTML(project.category || "Fintech")} / UPI payments</p>
        <h1>${escapeHTML(project.title || "Untitled project")}</h1>
        <p class="case-study-deck">${escapeHTML(project.excerpt || "")}</p>
        <div class="case-study-meta">
          <span>Product feature proposal</span><span>UX design</span>
          <span>Dark-theme wireframes</span><span>${escapeHTML(project.status || "Concept / Wireframes")}</span>
        </div>
      </header>
      ${project.coverImage
        ? '<img class="case-study-cover" src="' + escapeHTML(project.coverImage) + '" alt="' + escapeHTML(project.title || "Project cover") + '">'
        : '<div class="case-study-cover-placeholder"><strong>Google Pay · Post-payment Notes</strong><span>Independent product feature proposal and six-screen wireframe exploration.</span></div>'}
      ${bodyMarkup}
    `;

    // Give each Markdown image a consistent responsive presentation.
    caseStudyContainer.querySelectorAll(".case-study-image img").forEach(img => {
      img.addEventListener("error", () => {
        img.closest(".case-study-image")?.classList.add("image-unavailable");
      }, { once: true });
    });

    const articleBody = caseStudyContainer.querySelector(".case-study-body");
    if (articleBody) {
      const headings = [...articleBody.querySelectorAll("h2, h3")];
      if (headings.length) {
        headings.forEach((heading, index) => heading.id = "case-section-" + (index + 1));
        const toc = document.createElement("nav");
        toc.className = "case-study-toc";
        toc.setAttribute("aria-label", "On this page");
        toc.innerHTML = '<p class="case-study-toc-label">On this page</p><ol>' +
          headings.map((heading, index) => '<li class="' + heading.tagName.toLowerCase() + '"><a href="#case-section-' + (index + 1) + '">' + escapeHTML(heading.textContent) + "</a></li>").join("") +
          "</ol>";
        caseStudyContainer.insertBefore(toc, articleBody);
      }
    }
  } catch (error) {
    console.error("Case study failed to load:", error);
    if (caseStudyContainer) {
      caseStudyContainer.innerHTML = '<h1>Case study unavailable</h1><p>' + escapeHTML(error.message) + '</p><a href="portfolio.html">Return to Portfolio</a>';
    }
  }
}

loadCaseStudy();
