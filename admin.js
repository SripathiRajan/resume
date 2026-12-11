document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "resumeSiteData";
  const PDF_STORAGE_KEY = "resumeCustomPdf";
  const PDF_NAME_KEY = "resumeCustomPdfName";

  const toastEl = document.getElementById("adminToast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3500);
  }

  function cloneDefaults() {
    return JSON.parse(JSON.stringify(window.DEFAULT_RESUME_DATA || {}));
  }

  function loadData() {
    const defaults = cloneDefaults();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      return { ...defaults, ...JSON.parse(raw) };
    } catch {
      return defaults;
    }
  }

  let state = loadData();

  // DOM references
  const personalName = document.getElementById("personalName");
  const personalEyebrow = document.getElementById("personalEyebrow");
  const personalHeadline = document.getElementById("personalHeadline");
  const personalIntro = document.getElementById("personalIntro");
  const personalInitials = document.getElementById("personalInitials");
  const personalPhotoInput = document.getElementById("personalPhotoInput");
  const clearPhotoBtn = document.getElementById("clearPhotoBtn");
  const photoStatus = document.getElementById("photoStatus");

  const resumePdfInput = document.getElementById("resumePdfInput");
  const clearPdfBtn = document.getElementById("clearPdfBtn");
  const pdfStatus = document.getElementById("pdfStatus");

  const aboutList = document.getElementById("aboutList");
  const educationList = document.getElementById("educationList");
  const skillsList = document.getElementById("skillsList");
  const experienceList = document.getElementById("experienceList");
  const projectsList = document.getElementById("projectsList");
  const researchEditorList = document.getElementById("researchEditorList");

  const contactEmail = document.getElementById("contactEmail");
  const contactLinkedIn = document.getElementById("contactLinkedIn");
  const contactGitHub = document.getElementById("contactGitHub");
  const contactPortfolio = document.getElementById("contactPortfolio");

  function createField(labelText, inputEl, fullWidth = false) {
    const wrap = document.createElement("div");
    wrap.className = fullWidth ? "form-field form-field-full" : "form-field";
    const label = document.createElement("label");
    label.textContent = labelText;
    wrap.append(label, inputEl);
    return wrap;
  }

  function createTextInput(value, onInput, placeholder = "") {
    const input = document.createElement("input");
    input.type = "text";
    input.value = value || "";
    input.placeholder = placeholder;
    input.addEventListener("input", () => onInput(input.value));
    return input;
  }

  function createTextArea(value, rows, onInput, placeholder = "") {
    const area = document.createElement("textarea");
    area.rows = rows;
    area.value = value || "";
    area.placeholder = placeholder;
    area.addEventListener("input", () => onInput(area.value));
    return area;
  }

  function createRepeaterCard(labelText, onRemove) {
    const card = document.createElement("div");
    card.className = "repeater-item";
    const head = document.createElement("div");
    head.className = "repeater-item-head";

    const label = document.createElement("span");
    label.className = "repeater-item-label";
    label.textContent = labelText;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn-remove";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", onRemove);

    head.append(label, removeBtn);
    card.appendChild(head);
    return card;
  }

  function updateMediaStatuses() {
    if (photoStatus) {
      photoStatus.textContent = state.personal?.profileImage
        ? "Custom profile photo active."
        : "Using initials placeholder.";
    }
    if (pdfStatus) {
      const pdfName = localStorage.getItem(PDF_NAME_KEY);
      pdfStatus.textContent = pdfName
        ? `Uploaded in browser: ${pdfName}`
        : "No custom PDF uploaded in browser (uses resume.pdf if present).";
    }
  }

  function renderAbout() {
    aboutList.replaceChildren();
    (state.about || []).forEach((text, index) => {
      const card = createRepeaterCard(`Paragraph ${index + 1}`, () => {
        state.about.splice(index, 1);
        renderAbout();
      });
      const grid = document.createElement("div");
      grid.className = "form-grid";
      grid.appendChild(
        createField(
          "Paragraph Text",
          createTextArea(text, 3, (val) => {
            state.about[index] = val;
          }),
          true
        )
      );
      card.appendChild(grid);
      aboutList.appendChild(card);
    });
  }

  function renderEducation() {
    educationList.replaceChildren();
    (state.education || []).forEach((edu, index) => {
      const card = createRepeaterCard(`Education ${index + 1}`, () => {
        state.education.splice(index, 1);
        renderEducation();
      });
      const grid = document.createElement("div");
      grid.className = "form-grid";
      grid.append(
        createField(
          "Degree",
          createTextInput(edu.degree, (val) => {
            edu.degree = val;
          }),
          true
        ),
        createField(
          "Institution",
          createTextInput(edu.institution, (val) => {
            edu.institution = val;
          }),
          true
        ),
        createField(
          "Graduation",
          createTextInput(edu.graduation, (val) => {
            edu.graduation = val;
          })
        ),
        createField(
          "CGPA",
          createTextInput(edu.cgpa, (val) => {
            edu.cgpa = val;
          })
        )
      );
      card.appendChild(grid);
      educationList.appendChild(card);
    });
  }

  function renderSkills() {
    skillsList.replaceChildren();
    (state.skills || []).forEach((group, index) => {
      const card = createRepeaterCard(`Category ${index + 1}`, () => {
        state.skills.splice(index, 1);
        renderSkills();
      });
      const grid = document.createElement("div");
      grid.className = "form-grid";
      grid.append(
        createField(
          "Category Name",
          createTextInput(group.category, (val) => {
            group.category = val;
          }),
          true
        ),
        createField(
          "Skills (comma-separated)",
          createTextArea((group.items || []).join(", "), 2, (val) => {
            group.items = val
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean);
          }),
          true
        )
      );
      card.appendChild(grid);
      skillsList.appendChild(card);
    });
  }

  function renderExperience() {
    experienceList.replaceChildren();
    (state.experience || []).forEach((exp, index) => {
      const card = createRepeaterCard(`Experience ${index + 1}`, () => {
        state.experience.splice(index, 1);
        renderExperience();
      });
      const grid = document.createElement("div");
      grid.className = "form-grid";
      grid.append(
        createField(
          "Role / Title",
          createTextInput(exp.role, (val) => {
            exp.role = val;
          })
        ),
        createField(
          "Company",
          createTextInput(exp.company, (val) => {
            exp.company = val;
          })
        ),
        createField(
          "Duration",
          createTextInput(exp.duration, (val) => {
            exp.duration = val;
          })
        ),
        createField(
          "Location",
          createTextInput(exp.location, (val) => {
            exp.location = val;
          })
        ),
        createField(
          "Bullet Points (one per line)",
          createTextArea((exp.bullets || []).join("\n"), 4, (val) => {
            exp.bullets = val
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean);
          }),
          true
        )
      );
      card.appendChild(grid);
      experienceList.appendChild(card);
    });
  }

  function renderProjects() {
    projectsList.replaceChildren();
    (state.projects || []).forEach((proj, index) => {
      const card = createRepeaterCard(`Project ${index + 1}`, () => {
        state.projects.splice(index, 1);
        renderProjects();
      });
      const grid = document.createElement("div");
      grid.className = "form-grid";
      grid.append(
        createField(
          "Project Title",
          createTextInput(proj.title, (val) => {
            proj.title = val;
          })
        ),
        createField(
          "Achievement / Event Badge",
          createTextInput(proj.achievement, (val) => {
            proj.achievement = val;
          })
        ),
        createField(
          "Description",
          createTextArea(proj.description, 3, (val) => {
            proj.description = val;
          }),
          true
        ),
        createField(
          "Tags (comma-separated)",
          createTextInput((proj.tags || []).join(", "), (val) => {
            proj.tags = val
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean);
          }),
          true
        )
      );
      card.appendChild(grid);
      projectsList.appendChild(card);
    });
  }

  function renderResearch() {
    researchEditorList.replaceChildren();
    (state.research || []).forEach((item, index) => {
      const card = createRepeaterCard(`Publication ${index + 1}`, () => {
        state.research.splice(index, 1);
        renderResearch();
      });
      const grid = document.createElement("div");
      grid.className = "form-grid";
      grid.append(
        createField(
          "Venue / Status Badge",
          createTextInput(item.venue, (val) => {
            item.venue = val;
          }),
          true
        ),
        createField(
          "Paper Title",
          createTextArea(item.title, 2, (val) => {
            item.title = val;
          }),
          true
        ),
        createField(
          "Focus Areas",
          createTextInput(item.focus, (val) => {
            item.focus = val;
          }),
          true
        )
      );
      card.appendChild(grid);
      researchEditorList.appendChild(card);
    });
  }

  function renderAll() {
    const p = state.personal || {};
    personalName.value = p.name || "";
    personalEyebrow.value = p.eyebrow || "";
    personalHeadline.value = p.headline || "";
    personalIntro.value = p.intro || "";
    personalInitials.value = p.profileInitials || "";

    const c = state.contact || {};
    contactEmail.value = c.email || "";
    contactLinkedIn.value = c.linkedin || "";
    contactGitHub.value = c.github || "";
    contactPortfolio.value = c.portfolio || "";

    updateMediaStatuses();
    renderAbout();
    renderEducation();
    renderSkills();
    renderExperience();
    renderProjects();
    renderResearch();
  }

  function syncStaticFieldsToState() {
    state.personal = state.personal || {};
    state.personal.name = personalName.value.trim();
    state.personal.eyebrow = personalEyebrow.value.trim();
    state.personal.headline = personalHeadline.value.trim();
    state.personal.intro = personalIntro.value.trim();
    state.personal.profileInitials = personalInitials.value.trim() || "SR";

    state.contact = {
      email: contactEmail.value.trim(),
      linkedin: contactLinkedIn.value.trim(),
      github: contactGitHub.value.trim(),
      portfolio: contactPortfolio.value.trim()
    };
  }

  function saveState() {
    syncStaticFieldsToState();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      showToast("Changes saved! Open View Resume to see updates.");
    } catch {
      showToast("Could not save to browser storage (data may exceed storage quota).");
    }
  }

  function downloadTextFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // Add item buttons
  document.getElementById("addAboutBtn").addEventListener("click", () => {
    state.about = state.about || [];
    state.about.push("");
    renderAbout();
  });

  document.getElementById("addEducationBtn").addEventListener("click", () => {
    state.education = state.education || [];
    state.education.push({ degree: "", institution: "", graduation: "", cgpa: "" });
    renderEducation();
  });

  document.getElementById("addSkillGroupBtn").addEventListener("click", () => {
    state.skills = state.skills || [];
    state.skills.push({ category: "", items: [] });
    renderSkills();
  });

  document.getElementById("addExperienceBtn").addEventListener("click", () => {
    state.experience = state.experience || [];
    state.experience.push({ role: "", company: "", duration: "", location: "", bullets: [] });
    renderExperience();
  });

  document.getElementById("addProjectBtn").addEventListener("click", () => {
    state.projects = state.projects || [];
    state.projects.push({ title: "", achievement: "", description: "", tags: [] });
    renderProjects();
  });

  document.getElementById("addResearchBtn").addEventListener("click", () => {
    state.research = state.research || [];
    state.research.push({ venue: "", title: "", focus: "" });
    renderResearch();
  });

  // Profile photo upload
  personalPhotoInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast("Please choose an image smaller than 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      state.personal = state.personal || {};
      state.personal.profileImage = String(reader.result);
      updateMediaStatuses();
      showToast("Profile photo loaded. Click Save Changes to apply.");
    };
    reader.readAsDataURL(file);
  });

  clearPhotoBtn.addEventListener("click", () => {
    if (state.personal) state.personal.profileImage = "";
    personalPhotoInput.value = "";
    updateMediaStatuses();
    showToast("Profile photo removed. Click Save Changes to apply.");
  });

  // Resume PDF upload
  resumePdfInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      showToast("PDF exceeds 4 MB browser storage limit. Place resume.pdf in folder instead.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        localStorage.setItem(PDF_STORAGE_KEY, String(reader.result));
        localStorage.setItem(PDF_NAME_KEY, file.name);
        updateMediaStatuses();
        showToast(`Uploaded ${file.name} for Download Resume.`);
      } catch {
        showToast("Browser storage full. Place resume.pdf in the site folder instead.");
      }
    };
    reader.readAsDataURL(file);
  });

  clearPdfBtn.addEventListener("click", () => {
    localStorage.removeItem(PDF_STORAGE_KEY);
    localStorage.removeItem(PDF_NAME_KEY);
    resumePdfInput.value = "";
    updateMediaStatuses();
    showToast("Cleared uploaded PDF.");
  });

  // Save, Export, Import, Reset
  document.getElementById("saveAllBtn").addEventListener("click", saveState);

  document.getElementById("exportJsBtn").addEventListener("click", () => {
    syncStaticFieldsToState();
    const content = `window.DEFAULT_RESUME_DATA = ${JSON.stringify(state, null, 2)};\n`;
    downloadTextFile("resume-data.js", content, "application/javascript");
    showToast("Exported resume-data.js.");
  });

  document.getElementById("exportJsonBtn").addEventListener("click", () => {
    syncStaticFieldsToState();
    downloadTextFile("resume-data.json", JSON.stringify(state, null, 2), "application/json");
    showToast("Exported resume-data.json.");
  });

  document.getElementById("importJsonInput").addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        state = { ...cloneDefaults(), ...parsed };
        renderAll();
        saveState();
        showToast("Imported JSON and saved changes.");
      } catch {
        showToast("Invalid JSON file.");
      }
    };
    reader.readAsText(file);
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    if (!window.confirm("Reset all resume fields back to the default data?")) return;
    localStorage.removeItem(STORAGE_KEY);
    state = cloneDefaults();
    renderAll();
    showToast("Reset to default resume data.");
  });

  renderAll();
});
