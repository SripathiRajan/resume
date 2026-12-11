document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "resumeSiteData";
  const PDF_STORAGE_KEY = "resumeCustomPdf";
  const PDF_NAME_KEY = "resumeCustomPdfName";

  const navToggle = document.getElementById("navToggle");
  const primaryNav = document.getElementById("primaryNav");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");
  const downloadButtons = document.querySelectorAll(".js-download-resume");
  const resumeToast = document.getElementById("resumeToast");
  const currentYearEl = document.getElementById("currentYear");

  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  // Load saved resume data from localStorage or fallback to resume-data.js
  function loadResumeData() {
    const fallback = window.DEFAULT_RESUME_DATA || null;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return fallback;
      const parsed = JSON.parse(saved);
      return { ...fallback, ...parsed };
    } catch {
      return fallback;
    }
  }

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === "string") el.textContent = text;
    return el;
  }

  function buildContactSvg(kind, size = 20) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("aria-hidden", "true");

    if (kind === "email") {
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "1.8");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      const rect = document.createElementNS(svgNS, "rect");
      rect.setAttribute("x", "2");
      rect.setAttribute("y", "4");
      rect.setAttribute("width", "20");
      rect.setAttribute("height", "16");
      rect.setAttribute("rx", "2");
      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7");
      svg.append(rect, path);
    } else if (kind === "linkedin") {
      svg.setAttribute("fill", "currentColor");
      const path = document.createElementNS(svgNS, "path");
      path.setAttribute(
        "d",
        "M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"
      );
      svg.append(path);
    } else if (kind === "github") {
      svg.setAttribute("fill", "currentColor");
      const path = document.createElementNS(svgNS, "path");
      path.setAttribute(
        "d",
        "M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"
      );
      svg.append(path);
    } else {
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "1.8");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      const circle = document.createElementNS(svgNS, "circle");
      circle.setAttribute("cx", "12");
      circle.setAttribute("cy", "12");
      circle.setAttribute("r", "10");
      const p1 = document.createElementNS(svgNS, "path");
      p1.setAttribute("d", "M2 12h20");
      const p2 = document.createElementNS(svgNS, "path");
      p2.setAttribute(
        "d",
        "M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"
      );
      svg.append(circle, p1, p2);
    }

    return svg;
  }

  function renderResume(data) {
    if (!data) return;

    // Personal & Hero
    const p = data.personal || {};
    const brandLogo = document.getElementById("brandLogo");
    const heroEyebrow = document.getElementById("heroEyebrow");
    const heroTitle = document.getElementById("hero-title");
    const heroHeadline = document.getElementById("heroHeadline");
    const heroIntro = document.getElementById("heroIntro");
    const heroVisual = document.getElementById("heroVisual");
    const footerName = document.getElementById("footerName");

    if (p.name) {
      document.title = `${p.name} — Software Developer`;
      if (brandLogo) brandLogo.textContent = p.name;
      if (heroTitle) heroTitle.textContent = p.name;
      if (footerName) footerName.textContent = p.name;
    }
    if (heroEyebrow && p.eyebrow) heroEyebrow.textContent = p.eyebrow;
    if (heroHeadline && p.headline) heroHeadline.textContent = p.headline;
    if (heroIntro && p.intro) heroIntro.textContent = p.intro;

    if (heroVisual) {
      heroVisual.replaceChildren();
      if (p.profileImage) {
        const img = document.createElement("img");
        img.src = p.profileImage;
        img.alt = p.name ? `Profile photo of ${p.name}` : "Profile photo";
        img.className = "profile-photo";
        heroVisual.appendChild(img);
      } else {
        const placeholder = createEl("div", "profile-placeholder");
        placeholder.setAttribute("role", "img");
        placeholder.setAttribute(
          "aria-label",
          `Profile photo placeholder for ${p.name || "Developer"}`
        );
        placeholder.appendChild(
          createEl("span", "profile-initials", p.profileInitials || "SR")
        );
        placeholder.appendChild(createEl("span", "profile-caption", "Profile Photo"));
        heroVisual.appendChild(placeholder);
      }
    }

    // About
    const aboutContent = document.getElementById("aboutContent");
    if (aboutContent && Array.isArray(data.about)) {
      aboutContent.replaceChildren();
      data.about.forEach((para) => {
        if (para && para.trim()) {
          aboutContent.appendChild(createEl("p", "", para));
        }
      });
    }

    // Education
    const educationTimeline = document.getElementById("educationTimeline");
    if (educationTimeline && Array.isArray(data.education)) {
      educationTimeline.replaceChildren();
      data.education.forEach((edu) => {
        const article = createEl("article", "timeline-item card");
        const header = createEl("div", "timeline-header");
        const left = createEl("div");
        left.appendChild(createEl("h3", "card-title", edu.degree || ""));
        left.appendChild(createEl("p", "card-subtitle", edu.institution || ""));

        const meta = createEl("div", "timeline-meta");
        if (edu.graduation) meta.appendChild(createEl("span", "meta-badge", edu.graduation));
        if (edu.cgpa) meta.appendChild(createEl("span", "meta-highlight", edu.cgpa));

        header.append(left, meta);
        article.appendChild(header);
        educationTimeline.appendChild(article);
      });
    }

    // Skills
    const skillsGrid = document.getElementById("skillsGrid");
    if (skillsGrid && Array.isArray(data.skills)) {
      skillsGrid.replaceChildren();
      data.skills.forEach((group) => {
        const card = createEl("div", "card skill-group");
        card.appendChild(createEl("h3", "skill-group-title", group.category || ""));
        const ul = createEl("ul", "tag-list");
        (group.items || []).forEach((item) => {
          if (item && item.trim()) {
            ul.appendChild(createEl("li", "tag", item.trim()));
          }
        });
        card.appendChild(ul);
        skillsGrid.appendChild(card);
      });
    }

    // Experience
    const experienceTimeline = document.getElementById("experienceTimeline");
    if (experienceTimeline && Array.isArray(data.experience)) {
      experienceTimeline.replaceChildren();
      data.experience.forEach((exp) => {
        const article = createEl("article", "timeline-item card");
        const header = createEl("div", "timeline-header");
        const left = createEl("div");
        left.appendChild(createEl("h3", "card-title", exp.role || ""));
        left.appendChild(createEl("p", "card-subtitle", exp.company || ""));

        const meta = createEl("div", "timeline-meta");
        if (exp.duration) meta.appendChild(createEl("span", "meta-badge", exp.duration));
        if (exp.location) meta.appendChild(createEl("span", "meta-location", exp.location));

        header.append(left, meta);
        article.appendChild(header);

        if (Array.isArray(exp.bullets) && exp.bullets.length > 0) {
          const ul = createEl("ul", "bullet-list");
          exp.bullets.forEach((bullet) => {
            if (bullet && bullet.trim()) {
              ul.appendChild(createEl("li", "", bullet));
            }
          });
          article.appendChild(ul);
        }

        experienceTimeline.appendChild(article);
      });
    }

    // Projects
    const projectsGrid = document.getElementById("projectsGrid");
    if (projectsGrid && Array.isArray(data.projects)) {
      projectsGrid.replaceChildren();
      data.projects.forEach((proj) => {
        const article = createEl("article", "card project-card");
        const top = createEl("div", "project-top");
        if (proj.achievement) {
          top.appendChild(createEl("span", "achievement-badge", proj.achievement));
        }
        top.appendChild(createEl("h3", "card-title", proj.title || ""));
        article.appendChild(top);

        if (proj.description) {
          article.appendChild(createEl("p", "project-description", proj.description));
        }

        if (Array.isArray(proj.tags) && proj.tags.length > 0) {
          const ul = createEl("ul", "tech-list");
          ul.setAttribute("aria-label", "Technologies used");
          proj.tags.forEach((tag) => {
            if (tag && tag.trim()) {
              ul.appendChild(createEl("li", "tech-tag", tag.trim()));
            }
          });
          article.appendChild(ul);
        }

        projectsGrid.appendChild(article);
      });
    }

    // Research
    const researchList = document.getElementById("researchList");
    if (researchList && Array.isArray(data.research)) {
      researchList.replaceChildren();
      data.research.forEach((item) => {
        const article = createEl("article", "card research-card");
        if (item.venue) {
          const meta = createEl("div", "research-meta");
          meta.appendChild(createEl("span", "achievement-badge", item.venue));
          article.appendChild(meta);
        }
        article.appendChild(createEl("h3", "research-title", item.title || ""));
        if (item.focus) {
          const focusEl = createEl("p", "research-focus");
          const strong = createEl("strong", "", "Focus Areas: ");
          focusEl.append(strong, document.createTextNode(item.focus));
          article.appendChild(focusEl);
        }
        researchList.appendChild(article);
      });
    }

    // Contact & Footer
    const c = data.contact || {};
    const contactEntries = [
      {
        kind: "email",
        label: "Email",
        href: c.email ? `mailto:${c.email}` : "",
        value: c.email || "",
        external: false
      },
      {
        kind: "linkedin",
        label: "LinkedIn",
        href: c.linkedin || "",
        value: (c.linkedin || "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
        external: true
      },
      {
        kind: "github",
        label: "GitHub",
        href: c.github || "",
        value: (c.github || "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
        external: true
      },
      {
        kind: "portfolio",
        label: "Portfolio",
        href: c.portfolio || "",
        value: (c.portfolio || "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
        external: true
      }
    ].filter((entry) => entry.href);

    const contactGrid = document.getElementById("contactGrid");
    if (contactGrid) {
      contactGrid.replaceChildren();
      contactEntries.forEach((entry) => {
        const link = createEl("a", "card contact-card");
        link.href = entry.href;
        if (entry.external) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }

        const head = createEl("div", "contact-card-head");
        const iconSpan = createEl("span", "contact-icon");
        iconSpan.setAttribute("aria-hidden", "true");
        iconSpan.appendChild(buildContactSvg(entry.kind, 20));
        head.append(iconSpan, createEl("span", "contact-label", entry.label));

        link.append(head, createEl("span", "contact-value", entry.value));
        contactGrid.appendChild(link);
      });
    }

    const footerLinks = document.getElementById("footerLinks");
    if (footerLinks) {
      footerLinks.replaceChildren();
      contactEntries.forEach((entry) => {
        const link = createEl("a", "footer-link");
        link.href = entry.href;
        link.setAttribute("aria-label", entry.label);
        if (entry.external) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
        link.append(buildContactSvg(entry.kind, 16), createEl("span", "", entry.label));
        footerLinks.appendChild(link);
      });
    }
  }

  renderResume(loadResumeData());

  // Mobile navigation toggle
  function closeMobileMenu() {
    if (!primaryNav || !navToggle) return;
    primaryNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = primaryNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMobileMenu();
      }
    });
  }

  // Highlight active navigation link on scroll
  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const isMatch = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("active", isMatch);
          });
        });
      },
      {
        rootMargin: "-30% 0px -60% 0px",
        threshold: 0
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  // Toast helper for resume download feedback
  let toastTimeoutId = null;

  function showToast(message) {
    if (!resumeToast) return;
    resumeToast.textContent = message;
    resumeToast.hidden = false;

    if (toastTimeoutId) {
      clearTimeout(toastTimeoutId);
    }

    toastTimeoutId = setTimeout(() => {
      resumeToast.hidden = true;
    }, 4000);
  }

  // Download Resume handler: uses uploaded PDF in localStorage first, then resume.pdf
  downloadButtons.forEach((button) => {
    button.addEventListener("click", async (event) => {
      const customPdf = localStorage.getItem(PDF_STORAGE_KEY);
      if (customPdf) {
        event.preventDefault();
        const tempLink = document.createElement("a");
        tempLink.href = customPdf;
        tempLink.download =
          localStorage.getItem(PDF_NAME_KEY) || "Sripathi_Rajan_V_Resume.pdf";
        document.body.appendChild(tempLink);
        tempLink.click();
        tempLink.remove();
        return;
      }

      const href = button.getAttribute("href");
      if (!href || window.location.protocol === "file:") {
        return;
      }

      event.preventDefault();
      try {
        const response = await fetch(href, { method: "HEAD" });
        if (response.ok) {
          const tempLink = document.createElement("a");
          tempLink.href = href;
          tempLink.download = button.getAttribute("download") || "Sripathi_Rajan_V_Resume.pdf";
          document.body.appendChild(tempLink);
          tempLink.click();
          tempLink.remove();
        } else {
          showToast("Upload a PDF in admin.html or place resume.pdf in the site folder.");
        }
      } catch {
        showToast("Upload a PDF in admin.html or place resume.pdf in the site folder.");
      }
    });
  });
});
