const welcome = document.getElementById("welcome");
const welcomeText = welcome ? welcome.querySelector(".welcome-text") : null;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobileUA = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
const mobileNav = document.querySelector(".mobile-nav");
const updateMobileClass = () => {
  const isSmallScreen = window.matchMedia("(max-width: 900px)").matches;
  const isCoarse = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  const isMobile = isSmallScreen || isCoarse || isMobileUA;
  document.body.classList.toggle("is-mobile", isMobile);
  if (mobileNav) {
    mobileNav.style.display = isMobile ? "flex" : "";
  }
  console.log("[mobile]", { isSmallScreen, isCoarse, isMobileUA, isMobile });
};

updateMobileClass();
window.addEventListener("resize", updateMobileClass);

const showWelcome = () => {
  if (!welcome || !welcomeText) {
    console.warn("[welcome] missing elements", { welcome: !!welcome, welcomeText: !!welcomeText });
    document.body.classList.remove("welcome-active");
    return;
  }
  if (reduceMotion) {
    console.warn("[welcome] prefers-reduced-motion true");
    welcome.classList.add("welcome-dark");
    welcomeText.textContent = "Welcome.";
    setTimeout(() => {
      welcome.classList.add("out");
      setTimeout(() => {
        welcome.remove();
        document.body.classList.remove("welcome-active");
      }, 600);
    }, 1200);
    return;
  }

  const steps = [
    { text: "Hello.", theme: "dark" },
    { text: "Welcome.", theme: "light" },
    { text: "I'm Manie Klerk.", theme: "dark" },
    { text: "Let's explore my portfolio...", theme: "light" }
  ];

  if (!welcomeText.textContent.trim()) {
    welcomeText.textContent = steps[0].text;
  }
  console.log("[welcome] start", {
    reduceMotion,
    ua: navigator.userAgent,
    screen: { w: window.innerWidth, h: window.innerHeight }
  });

  let index = 0;
  let typingFrame = null;
  const isSmallScreen = window.matchMedia("(max-width: 600px)").matches || isMobileUA;
  console.log("[welcome] isSmallScreen", isSmallScreen);

  const typeText = (node, text, duration, done) => {
    if (typingFrame) {
      cancelAnimationFrame(typingFrame);
    }
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const count = Math.floor(progress * text.length);
      node.textContent = text.slice(0, count);
      if (progress < 1) {
        typingFrame = requestAnimationFrame(step);
      } else {
        node.textContent = text;
        typingFrame = null;
        if (done) {
          done();
        }
      }
    };
    typingFrame = requestAnimationFrame(step);
    setTimeout(() => {
      if (!node.textContent) {
        node.textContent = text;
      }
    }, 200);
  };

  const showStep = () => {
    const step = steps[index];
    console.log("[welcome] step", index, step);
    const text = step.text;
    welcome.classList.toggle("welcome-light", step.theme === "light");
    welcome.classList.toggle("welcome-dark", step.theme === "dark");
    welcomeText.textContent = "";
    const line = document.createElement("div");
    line.className = "welcome-line";
    const textSpan = document.createElement("span");
    textSpan.className = "welcome-type";
    const caret = document.createElement("span");
    caret.className = "welcome-caret";
    caret.textContent = "▍";
    if (text.includes("Manie Klerk")) {
      line.classList.add("welcome-name");
    }
    if (text.includes("Let's explore my portfolio")) {
      line.classList.add("welcome-center");
    }
    line.appendChild(textSpan);
    line.appendChild(caret);
    welcomeText.appendChild(line);

    const typingDuration = isSmallScreen
      ? Math.max(1100, Math.min(2000, text.length * 60))
      : Math.max(500, Math.min(900, text.length * 28));
    const holdDuration = isSmallScreen ? 900 : 350;
    console.log("[welcome] timing", { typingDuration, holdDuration, textLen: text.length });

    typeText(textSpan, text, typingDuration, () => {
      if (index < steps.length - 1) {
        index += 1;
        setTimeout(showStep, holdDuration);
      } else {
        setTimeout(() => {
          welcome.classList.add("out");
          setTimeout(() => {
            welcome.remove();
            document.body.classList.remove("welcome-active");
          }, 900);
        }, holdDuration);
      }
    });
  };

  showStep();
};

showWelcome();

const orbit = document.querySelector(".hero-orbit");
if (orbit && !reduceMotion) {
  const logos = Array.from(orbit.querySelectorAll(".float-logo"));
  const pathMap = new Map();
  const randomBetween = (min, max) => min + Math.random() * (max - min);
  orbit.querySelectorAll(".orbit-svg path").forEach((path) => {
    const key = path.dataset.line;
    if (key) {
      pathMap.set(key, path);
    }
  });
  pathMap.forEach((path) => {
    const dash = Math.floor(randomBetween(4, 10));
    const gap = Math.floor(randomBetween(6, 14));
    path.style.strokeDasharray = `${dash} ${gap}`;
    path.style.strokeWidth = randomBetween(0.9, 1.6).toFixed(2);
    path.style.opacity = randomBetween(0.4, 0.8).toFixed(2);
    path.style.animationDuration = `${randomBetween(4, 8)}s`;
  });

  logos.forEach((logo) => {
    const bend = (Math.random() * 0.8 + 0.2) * (Math.random() < 0.5 ? -1 : 1);
    logo.dataset.bend = `${bend}`;
  });

  const buildAnchors = () => {
    const rect = orbit.getBoundingClientRect();
    const padding = 70;
    const maxX = rect.width / 2 - padding;
    const maxY = rect.height / 2 - padding;
    const count = logos.length;
    const cols = Math.ceil(Math.sqrt(count));
    const rows = Math.ceil(count / cols);
    const anchors = [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (anchors.length >= count) {
          break;
        }
        const u = (c + 0.5) / cols;
        const v = (r + 0.5) / rows;
        const x = (u - 0.5) * 2 * maxX * 0.95;
        const y = (v - 0.5) * 2 * maxY * 0.85;
        anchors.push({ x, y });
      }
    }
    for (let i = anchors.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [anchors[i], anchors[j]] = [anchors[j], anchors[i]];
    }
    anchors.forEach((anchor) => {
      anchor.x += randomBetween(-maxX * 0.1, maxX * 0.1);
      anchor.y += randomBetween(-maxY * 0.1, maxY * 0.1);
    });
    return { anchors, maxX, maxY };
  };

  const assignLoopPath = (logo, index, anchorData) => {
    const { anchors, maxX, maxY } = anchorData;
    const base = anchors[index] || { x: 0, y: 0 };
    const centerX = base.x;
    const centerY = base.y;
    const ampX = randomBetween(maxX * 0.25, maxX * 0.5);
    const ampY = randomBetween(maxY * 0.22, maxY * 0.45);
    const rot = randomBetween(0, Math.PI * 2);
    const points = [];
    for (let i = 0; i < 4; i += 1) {
      const t = i * (Math.PI / 2) + randomBetween(-0.45, 0.45);
      const x = centerX + Math.cos(t) * ampX;
      const y = centerY + Math.sin(t) * ampY;
      const rx = x * Math.cos(rot) - y * Math.sin(rot);
      const ry = x * Math.sin(rot) + y * Math.cos(rot);
      points.push({ x: rx, y: ry });
    }
    logo.style.setProperty("--x1", `${points[0].x}px`);
    logo.style.setProperty("--y1", `${points[0].y}px`);
    logo.style.setProperty("--x2", `${points[1].x}px`);
    logo.style.setProperty("--y2", `${points[1].y}px`);
    logo.style.setProperty("--x3", `${points[2].x}px`);
    logo.style.setProperty("--y3", `${points[2].y}px`);
    logo.style.setProperty("--x4", `${points[3].x}px`);
    logo.style.setProperty("--y4", `${points[3].y}px`);
    logo.style.setProperty("--orbit", `${randomBetween(34, 58)}s`);
    logo.style.setProperty("--delay", `-${randomBetween(0, 24)}s`);
    logo.style.setProperty("--line-angle", `${randomBetween(0, 180)}deg`);
    logo.style.setProperty("--line-spin", `${randomBetween(12, 22)}s`);
    logo.style.setProperty("--line-len", `${randomBetween(5200, 6800)}%`);
    logo.style.setProperty("--line-thick", `${randomBetween(1.4, 2.2)}px`);
  };

  const updatePaths = () => {
    const rect = orbit.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    logos.forEach((logo) => {
      const key = logo.dataset.logo;
      const path = pathMap.get(key);
      if (!path) {
        return;
      }
      const logoRect = logo.getBoundingClientRect();
      const lx = logoRect.left + logoRect.width / 2 - rect.left;
      const ly = logoRect.top + logoRect.height / 2 - rect.top;
      const dx = lx - cx;
      const dy = ly - cy;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const bend = Number(logo.dataset.bend || 0.5);
      const offset = Math.min(70, len * 0.3) * bend;
      const mx = (cx + lx) / 2 + nx * offset;
      const my = (cy + ly) / 2 + ny * offset;
      path.setAttribute("d", `M ${cx} ${cy} Q ${mx} ${my} ${lx} ${ly}`);
    });
    requestAnimationFrame(updatePaths);
  };

  const assignAllLoopPaths = () => {
    const anchorData = buildAnchors();
    logos.forEach((logo, index) => assignLoopPath(logo, index, anchorData));
  };

  assignAllLoopPaths();
  window.addEventListener("resize", assignAllLoopPaths);
  requestAnimationFrame(updatePaths);
}

const shouldSkipTyping = (element) => {
  if (!element.textContent || !element.textContent.trim()) {
    return true;
  }
  if (element.childElementCount > 0) {
    return true;
  }
  if (element.closest(".modal")) {
    return true;
  }
  if (element.classList.contains("role-type") || element.classList.contains("welcome-text")) {
    return true;
  }
  if (element.classList.contains("pill-fallback") || element.classList.contains("stack-fallback")) {
    return true;
  }
  return false;
};

const prepareTypingTargets = () => {
  const selector = [
    "main h1",
    "main h2",
    "main h3",
    "main h4",
    "main h5",
    "main h6",
    "main p",
    "main li",
    "main span",
    "main a",
    "main button",
    "main label",
    "main em",
    "main strong",
    "footer p",
    "footer span",
    "footer a"
  ].join(", ");

  document.querySelectorAll(selector).forEach((element) => {
    if (element.dataset.typePrepared === "true") {
      return;
    }
    if (shouldSkipTyping(element)) {
      return;
    }
    element.dataset.typePrepared = "true";
    element.dataset.typeText = element.textContent;
    element.textContent = "";
    element.classList.add("type-on-scroll", "reveal-item");
  });
};

const applyStaggerDelays = () => {
  const sectionsForStagger = document.querySelectorAll("section");
  sectionsForStagger.forEach((section) => {
    const items = Array.from(section.querySelectorAll(".reveal-item"));
    items.forEach((item, index) => {
      const delay = index * 80;
      item.style.transitionDelay = `${delay}ms`;
      item.style.animationDelay = `${delay}ms`;
    });
  });
};

const startTyping = (element) => {
  if (!element.dataset.typeText || element.dataset.typed === "true") {
    return;
  }
  element.dataset.typed = "true";
  const text = element.dataset.typeText;
  if (reduceMotion) {
    element.textContent = text;
    return;
  }
  let index = 0;
  const maxDuration = Number(element.dataset.typeSpeed) || 1800;
  const interval = Math.max(8, Math.floor(maxDuration / Math.max(text.length, 1)));
  const typeNext = () => {
    element.textContent = text.slice(0, index + 1);
    index += 1;
    if (index < text.length) {
      setTimeout(typeNext, interval);
    }
  };
  typeNext();
};

const revealElementNow = (element) => {
  if (!element || element.classList.contains("is-visible")) {
    return;
  }
  element.classList.add("is-visible");
  if (element.dataset.typeText) {
    startTyping(element);
  }
};

const revealSectionItems = (root) => {
  if (!root) {
    return;
  }
  const items = root.querySelectorAll(".reveal-item");
  items.forEach((item) => revealElementNow(item));
};

prepareTypingTargets();
applyStaggerDelays();

const revealElements = document.querySelectorAll(".reveal, .reveal-item");

const observer = new IntersectionObserver(
  (entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        revealElementNow(entry.target);
        obs.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.2 }
);

revealElements.forEach((el) => observer.observe(el));

const navLinks = document.querySelectorAll(".nav-links a");
const sections = document.querySelectorAll("section[id]");

const setActive = (id) => {
  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
  });
};

const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        setActive(entry.target.id);
      }
    });
  },
  { threshold: 0.6 }
);

sections.forEach((section) => navObserver.observe(section));

const sectionRevealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        revealSectionItems(entry.target);
      }
    });
  },
  { threshold: 0.15, rootMargin: "0px 0px -10% 0px" }
);

sections.forEach((section) => sectionRevealObserver.observe(section));

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    const id = link.getAttribute("href").replace("#", "");
    setActive(id);
  });
});

const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    tabPanels.forEach((panel) => panel.classList.remove("active"));
    btn.classList.add("active");
    const target = document.getElementById(btn.dataset.tab);
    if (target) {
      target.classList.add("active");
      revealSectionItems(target);
    }
  });
});

const roleTarget = document.querySelector(".role-type");
const roles = [
  "Developer",
  "Data Analyst",
  "Technical Writer",
  "Researcher",
  "Systems Engineer",
  "Data Visualization Specialist",
  "Automation Engineer"
];
let roleIndex = 0;
let charIndex = 0;
let deleting = false;

const typeRole = () => {
  if (!roleTarget) {
    return;
  }
  const currentRole = roles[roleIndex];
  if (!deleting) {
    roleTarget.textContent = currentRole.slice(0, charIndex + 1);
    charIndex += 1;
    if (charIndex === currentRole.length) {
      deleting = true;
      setTimeout(typeRole, 1200);
      return;
    }
  } else {
    roleTarget.textContent = currentRole.slice(0, charIndex - 1);
    charIndex -= 1;
    if (charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
    }
  }
  setTimeout(typeRole, deleting ? 60 : 90);
};

typeRole();

const skillPills = document.querySelectorAll(".skill-pill");
const skillModal = document.getElementById("skill-modal");
const modalTitle = document.getElementById("modal-title");
const modalText = document.getElementById("modal-text");
const modalLink = document.getElementById("modal-link");
const modalImage = document.getElementById("modal-image");
const modalMedia = modalImage ? modalImage.closest(".modal-media") : null;
const modalClose = skillModal ? skillModal.querySelector(".modal-close") : null;
const modalBackdrop = skillModal ? skillModal.querySelector("[data-close]") : null;

const skillData = {
  matlab: {
    title: "MATLAB",
    text: "<p>I use MATLAB for numerical computing, simulations, and analytical modeling. I work extensively with matrices, mathematical modeling, data visualization, and algorithm development for research-driven and engineering problems. MATLAB allows me to prototype ideas quickly while maintaining mathematical rigor.</p>",
    link: "#portfolio",
    image: "assets/images/matlab.jpg"
  },
  python: {
    title: "Python",
    text: "<p>I write clean, structured code to automate tasks, process data, and integrate analysis pipelines with applications. I emphasize readability, maintainability, and proper documentation.</p>",
    link: "#portfolio"
  },
  rust: {
    title: "Rust",
    text: "<p>I use Rust for systems programming and performance-critical tools. I focus on memory safety, efficiency, and reliability when building command-line utilities, data parsers, and backend components. Rust allows me to write low-level code without sacrificing correctness.</p>",
    link: "#portfolio",
    image: "assets/images/rust-icon.png"
  },
  r: {
    title: "R",
    text: "<p>I use R for advanced statistical analysis and data science workflows. I apply regression models, hypothesis testing, exploratory data analysis, and high-quality visualizations to extract insights from complex datasets. I also focus on reproducibility and clear interpretation of results.</p>",
    link: "#portfolio",
    image: "assets/images/r.jpg"
  },
  stata: {
    title: "Stata",
    text: "<p>I use Stata for statistical analysis, econometric modeling, and applied research workflows, particularly in academic and policy-oriented contexts. I work with cross-sectional, panel, and time-series data, applying appropriate statistical techniques based on research design and data structure.</p><p>I use Stata to perform data cleaning, variable transformation, descriptive analysis, regression modeling, and hypothesis testing. My work includes linear and nonlinear models, fixed and random effects models, and robustness checks to ensure validity of results.</p><p>I also use Stata for producing publication-ready tables and statistical outputs, carefully interpreting coefficients, confidence intervals, and model diagnostics. I place strong emphasis on reproducibility by using do-files, clear variable naming, and well-documented analysis workflows.</p><p>In research settings, I integrate Stata outputs into academic papers, including methodology, results, and discussion sections, ensuring that statistical findings are clearly explained and aligned with research questions.</p>",
    link: "#portfolio"
  },
  java: {
    title: "Java",
    text: "<p>Backend services, data processing tools, and structured application logic built for reliability and maintainability.</p>",
    link: "#portfolio"
  },
  excel: {
    title: "Microsoft Excel",
    text: "<p>I use Excel for data cleaning, exploratory analysis, dashboards, and automation. I work with advanced formulas, pivot tables, conditional logic, and VBA to streamline workflows and create reports that are accessible to non-technical stakeholders.</p>",
    link: "#portfolio",
    image: "assets/images/excel-icon.png"
  },
  spss: {
    title: "SPSS",
    text: "<p>I use SPSS primarily for survey analysis and academic or social science research. My work includes data cleaning, variable coding, descriptive statistics, inferential testing, reliability analysis, and structured reporting suitable for academic and institutional use.</p>",
    link: "#portfolio",
    image: "assets/images/spss-icon.png"
  },
  html: {
    title: "HTML",
    text: "<p>I build semantic, accessible markup that structures content for clarity, SEO, and maintainability.</p>",
    link: "#portfolio",
    image: "assets/images/html.jpeg"
  },
  css: {
    title: "CSS",
    text: "<p>I craft responsive layouts and polished UI systems with clean, scalable styles.</p>",
    link: "#portfolio",
    image: "assets/images/css.webp"
  },
  javascript: {
    title: "JavaScript",
    text: "<p>I build interactive interfaces, data-driven behaviors, and frontend logic with clean, maintainable JS.</p>",
    link: "#portfolio",
    image: "assets/images/javascript.webp"
  },
  backend: {
    title: "Backend Development & Databases",
    text: "<p>I develop server-side logic for data-driven web applications, including authentication, database interactions, and API-style workflows. My systems are designed to support analysis, reporting, and long-term maintainability.</p>",
    link: "#portfolio",
    image: "assets/images/backend-development-databases.jpg"
  },
  php: {
    title: "PHP",
    text: "<p>I build server-side functionality and data-driven web systems with PHP, focusing on clean structure, security, and maintainable backend logic.</p>",
    link: "#portfolio"
  },
  "tech-writing": {
    title: "Technical Writing",
    text: "<p>I write clear and structured technical documentation for software projects, data analysis workflows, and system designs. My documentation explains not just how something works, but why specific design or methodological choices were made.</p>",
    link: "#portfolio",
    image: "assets/images/technical-writing.jpg"
  },
  "academic-writing": {
    title: "Academic Writing & Research Papers",
    text: "<p>I write academic-style papers and research reports, including:</p><ul><li>Literature reviews</li><li>Methodology sections</li><li>Data analysis and results</li><li>Discussion and conclusion sections</li></ul><p>My writing follows formal academic standards and focuses on clarity, evidence-based reasoning, and proper interpretation of statistical results.</p>",
    link: "#portfolio",
    image: "assets/images/academic-writing.jpg"
  },
  reports: {
    title: "Project Reports & Case Studies",
    text: "<p>I produce detailed project write-ups that document the full lifecycle of a project — problem definition, tools used, approach, results, limitations, and future improvements.</p>",
    link: "#portfolio",
    image: "assets/images/project-reports-case-studies.jpg"
  },
  knowledge: {
    title: "Research Communication & Knowledge Sharing",
    text: "<p>I regularly translate complex technical and statistical work into understandable formats for different audiences. This includes:</p><ul><li>Research summaries</li><li>Technical blog posts</li><li>Tutorials and guides</li><li>Internal and external documentation</li></ul><p>My goal is always to ensure that insights are accurate, transparent, and accessible.</p>",
    link: "#portfolio"
  },
  "version-control": {
    title: "Version Control (Git/GitHub)",
    text: "<p>I use version control to manage code, track changes, collaborate effectively, and maintain clean project histories.</p>",
    link: "#portfolio",
    image: "assets/images/version-control.jpg"
  },
  visualization: {
    title: "Data Visualization & Reporting",
    text: "<p>I design charts, tables, dashboards, and reports that communicate insights clearly without distortion or overcomplication.</p>",
    link: "#portfolio",
    image: "assets/images/data-visualization-reporting.avif"
  },
  "problem-solving": {
    title: "Structured Problem Solving",
    text: "<p>I approach problems by breaking them down into manageable components, selecting appropriate tools, validating results, and documenting decisions thoroughly.</p>",
    link: "#portfolio",
    image: "assets/images/structured-problem-solving.jpeg"
  },
  scripting: {
    title: "General Programming & Scripting",
    text: "<p>I write clean, structured code to automate tasks, process data, and integrate analysis pipelines with applications. I emphasize readability, maintainability, and proper documentation.</p>",
    link: "#portfolio",
    image: "assets/images/scripting.jpg"
  }
};

let modalCloseTimer = null;

const openSkillModal = (key) => {
  if (!skillModal) {
    return;
  }
  if (modalCloseTimer) {
    clearTimeout(modalCloseTimer);
    modalCloseTimer = null;
  }
  skillModal.classList.remove("closing");
  const data = skillData[key];
  if (!data) {
    return;
  }
  modalTitle.textContent = data.title;
  modalText.innerHTML = data.text;
  modalLink.href = data.link;
  if (modalImage && modalMedia) {
    if (data.image) {
      modalImage.src = data.image;
      modalImage.alt = `${data.title} sample`;
      modalMedia.classList.add("has-image");
    } else {
      modalImage.removeAttribute("src");
      modalImage.alt = "";
      modalMedia.classList.remove("has-image");
    }
  }
  skillModal.classList.add("open");
  skillModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
};

const closeSkillModal = () => {
  if (!skillModal) {
    return;
  }
  if (skillModal.classList.contains("closing")) {
    return;
  }
  skillModal.classList.add("closing");
  modalCloseTimer = window.setTimeout(() => {
    skillModal.classList.remove("open");
    skillModal.classList.remove("closing");
    skillModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    modalCloseTimer = null;
  }, 450);
};

skillPills.forEach((pill) => {
  const key = pill.dataset.skill;
  pill.setAttribute("role", "button");
  pill.setAttribute("tabindex", "0");
  pill.addEventListener("click", () => openSkillModal(key));
  pill.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openSkillModal(key);
    }
  });
});

const stackCards = document.querySelectorAll(".stack-card");

stackCards.forEach((card) => {
  const key = card.dataset.stack;
  card.addEventListener("click", () => openSkillModal(key));
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openSkillModal(key);
    }
  });
  card.setAttribute("role", "button");
  card.setAttribute("tabindex", "0");
});

if (modalClose) {
  modalClose.addEventListener("click", closeSkillModal);
}

if (modalBackdrop) {
  modalBackdrop.addEventListener("click", closeSkillModal);
}

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && skillModal && skillModal.classList.contains("open")) {
    closeSkillModal();
  }
});
