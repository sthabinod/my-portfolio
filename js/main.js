// Page setup: diagrams, project tabs, timeline, photo skills, small widgets.

// ---------- stack diagram ----------
const stackEl = document.getElementById("stack-diagram");
const stackDiagram = createDiagram(stackEl, SYSTEMS[0], { title: "Production stack" });

// run the first flow once when the section scrolls into view
if (!reducedMotion) {
  const stackObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      stackDiagram.run(0);
      stackObserver.disconnect();
    }
  }, { threshold: 0.4 });
  stackObserver.observe(stackEl);
}

// ---------- project tabs ----------
const projects = SYSTEMS.slice(1);
const tabs = document.getElementById("tabs");
const projectDiagram = document.getElementById("project-diagram");
const projectInfo = document.getElementById("project-info");
let currentDiagram = null;

tabs.innerHTML = projects.map((p, i) => `
  <button class="tab" role="tab" aria-selected="${i === 0}" data-index="${i}">
    ${escapeHtml(p.name)}<small>${escapeHtml(p.company.split(",")[0])}</small>
  </button>`).join("");

function showProject(index) {
  const p = projects[index];
  if (currentDiagram) currentDiagram.stop();

  tabs.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-selected", Number(t.dataset.index) === index));

  projectInfo.innerHTML = `
    <h3>${escapeHtml(p.name)}</h3>
    <p class="project__company">${escapeHtml(p.company)}</p>
    <ul>${p.points.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>
    <ul class="pills">${p.tools.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>
    <div class="box-info" id="box-info"><p class="text-small">Click a box in the diagram to see what it does.</p></div>`;

  const info = document.getElementById("box-info");
  currentDiagram = createDiagram(projectDiagram, p, {
    onSelect(b) {
      info.innerHTML = `<strong>${escapeHtml(b.title)}</strong><p>${escapeHtml(b.info)}</p>`;
    },
  });
}

tabs.addEventListener("click", (e) => {
  const tab = e.target.closest(".tab");
  if (tab) showProject(Number(tab.dataset.index));
});

tabs.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
  const all = [...tabs.children];
  const current = all.findIndex((t) => t.getAttribute("aria-selected") === "true");
  const next = (current + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length;
  showProject(next);
  all[next].focus();
});

showProject(0);

function openProject(id) {
  const index = projects.findIndex((p) => p.id === id);
  if (index < 0) return;
  showProject(index);
  document.getElementById("systems").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
}

// ---------- experience timeline ----------
const toMonths = (s) => {
  const [y, m] = s.split("-").map(Number);
  return y * 12 + (m - 1);
};
const START = toMonths("2018-01");
const RANGE = toMonths("2029-01") - START;
const percent = (months) => ((months - START) / RANGE) * 100;
const formatDate = (s) => {
  const [y, m] = s.split("-");
  return new Date(+y, +m - 1).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
};

const timeline = document.getElementById("timeline");
const years = [];
for (let y = 2018; y <= 2029; y++) years.push(`<span style="left:${percent(y * 12)}%">${y}</span>`);
document.getElementById("years").innerHTML = years.join("");

timeline.insertAdjacentHTML("beforeend", JOBS.map((job) => {
  const left = percent(toMonths(job.from));
  const width = percent(toMonths(job.to)) - left;
  const barClass = job.type === "study" ? "timeline__bar--study" : job.type === "now" ? "timeline__bar--now" : "";
  const end = job.type === "now" ? "2028 (expected)" : formatDate(job.to);

  return `
    <div class="timeline__row" data-job="${job.id}">
      <div class="timeline__name">${escapeHtml(job.name)}<small>${escapeHtml(job.role)}</small></div>
      <div class="timeline__lane">
        <button class="timeline__bar ${barClass}" style="left:${left}%;width:${width}%"
                aria-expanded="false" aria-controls="job-${job.id}" data-id="${job.id}"
                aria-label="${escapeHtml(job.name)}, ${formatDate(job.from)} to ${end}"></button>
      </div>
      <div class="timeline__details" id="job-${job.id}" hidden>
        <strong>${escapeHtml(job.name)}</strong>, ${formatDate(job.from)} to ${end}
        <ul>${job.points.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul>
        ${job.project ? `<button class="link-button" type="button" data-project="${job.project}">Open the project diagram</button>` : ""}
      </div>
    </div>`;
}).join(""));

timeline.addEventListener("click", (e) => {
  const link = e.target.closest("[data-project]");
  if (link) return openProject(link.dataset.project);

  const bar = e.target.closest(".timeline__bar");
  if (!bar) return;
  const wasOpen = bar.getAttribute("aria-expanded") === "true";
  timeline.querySelectorAll(".timeline__bar").forEach((b) => b.setAttribute("aria-expanded", "false"));
  timeline.querySelectorAll(".timeline__details").forEach((d) => (d.hidden = true));
  if (!wasOpen) {
    bar.setAttribute("aria-expanded", "true");
    document.getElementById("job-" + bar.dataset.id).hidden = false;
  }
});

timeline.querySelector('[data-id="musezade"]').click();

// skill filter
const filters = document.getElementById("filters");
filters.innerHTML = `<button type="button" aria-pressed="true" data-skill="">All</button>` +
  FILTER_SKILLS.map((s) => `<button type="button" aria-pressed="false" data-skill="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join("");

function filterBySkill(skill) {
  filters.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.skill === skill));
  JOBS.forEach((job) => {
    const row = timeline.querySelector(`[data-job="${job.id}"]`);
    row.classList.toggle("faded", skill !== "" && !job.skills.includes(skill));
  });
}

filters.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) filterBySkill(b.dataset.skill);
});

// ---------- skills ----------
document.getElementById("skill-groups").innerHTML = SKILL_GROUPS.map(([title, items], i) => `
  <div class="card">
    <h3>${escapeHtml(title)}</h3>
    <ul class="pills ${i === 3 ? "pills--green" : ""}">${items.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>
  </div>`).join("");

// ---------- skills around the photo ----------
const portraitSkills = document.getElementById("portrait-skills");
portraitSkills.innerHTML = PORTRAIT_SKILLS.map(([name, angle]) => {
  const rad = (angle * Math.PI) / 180;
  const x = 50 + 45 * Math.sin(rad);
  const y = 50 - 46 * Math.cos(rad);
  return `<button type="button" class="skill-pill" data-skill="${escapeHtml(name)}"
            style="left:${x}%;top:${y}%" title="Show jobs where I used ${escapeHtml(name)}">${escapeHtml(name)}</button>`;
}).join("");

portraitSkills.addEventListener("click", (e) => {
  const pill = e.target.closest(".skill-pill");
  if (!pill) return;
  filterBySkill(pill.dataset.skill);
  document.getElementById("experience").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
});

// ---------- MRes progress ----------
const mresStart = new Date(SITE.mresStart);
const mresEnd = new Date(SITE.mresEnd);
const today = new Date();
const progress = Math.min(1, Math.max(0, (today - mresStart) / (mresEnd - mresStart)));
const week = Math.max(1, Math.ceil((today - mresStart) / (7 * 24 * 60 * 60 * 1000)));

document.getElementById("progress-value").textContent = Math.round(progress * 100) + "%";
document.getElementById("progress-label").textContent = progress >= 1 ? "finished" : `of the course done (week ${week})`;
document.getElementById("progress-bar").style.strokeDashoffset = 264 * (1 - Math.max(0.02, progress));
document.getElementById("mres-week").textContent = progress >= 1 ? "MRes AI, finished" : `MRes AI, week ${week}`;

// ---------- time zone overlap ----------
// For each zone: how many hours of a 9-18 local day overlap with 9-18 in London.
const ZONES = [["Central Europe", 1], ["UK", 0], ["Eastern Europe", 2], ["US East", -5], ["India", 5.5]];
const DAY_START = 9;
const DAY_END = 18;

document.getElementById("overlap").innerHTML = ZONES.map(([name, offset]) => {
  const theirStart = DAY_START - offset; // their 9am in London time
  const theirEnd = DAY_END - offset;
  const from = Math.max(DAY_START, theirStart);
  const to = Math.min(DAY_END, theirEnd);
  const hours = Math.max(0, to - from);
  const left = ((from - DAY_START) / (DAY_END - DAY_START)) * 100;
  const width = (hours / (DAY_END - DAY_START)) * 100;

  return `
    <div class="overlap__row">
      <span>${name}</span>
      <div class="overlap__bar"><i class="${hours >= 6 ? "" : "short"}" style="left:${left}%;width:${width}%"></i></div>
      <span>${hours} hours</span>
    </div>`;
}).join("");

// ---------- contact ----------
if (SITE.github) {
  const a = document.getElementById("link-github");
  a.href = SITE.github;
  a.hidden = false;
}
if (SITE.linkedin) {
  const a = document.getElementById("link-linkedin");
  a.href = SITE.linkedin;
  a.hidden = false;
}

document.getElementById("copy-email").addEventListener("click", async () => {
  const status = document.getElementById("copy-status");
  try {
    await navigator.clipboard.writeText(SITE.email);
    status.textContent = "Email copied.";
  } catch (err) {
    status.textContent = "Couldn't copy automatically. Please select the address above.";
  }
});
