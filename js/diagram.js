// Small SVG diagram renderer.
// Draws boxes and edges from data.js and animates a "packet" along the edges
// when you run a flow, printing a log line for each step.

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]);
}

function drawBox(b) {
  const cx = b.x + b.w / 2;
  const titleY = b.sub ? b.y + b.h / 2 - 3 : b.y + b.h / 2 + 5;
  const typeClass = b.type ? `box--${b.type}` : "";

  return `
    <g class="box ${typeClass}" tabindex="0" role="button" data-box="${b.id}"
       aria-label="${escapeHtml(b.title)}: ${escapeHtml(b.info)}">
      <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="8"></rect>
      <text x="${cx}" y="${titleY}" text-anchor="middle">${escapeHtml(b.title)}</text>
      ${b.sub ? `<text class="sub" x="${cx}" y="${titleY + 18}" text-anchor="middle">${escapeHtml(b.sub)}</text>` : ""}
    </g>`;
}

function createDiagram(container, system, options = {}) {
  const [width, height] = system.size;
  const boxes = Object.fromEntries(system.boxes.map((b) => [b.id, b]));
  const edges = Object.fromEntries(system.edges.map((e) => [e[0], e]));

  const flowButtons = system.flows
    .map((f, i) => `<button class="btn" type="button" data-flow="${i}">${escapeHtml(f.name)}</button>`)
    .join("");

  const edgePaths = system.edges
    .map(([id, , , d, style]) => `<path class="edge ${style ? "edge--" + style : ""}" data-edge="${id}" d="${d}"></path>`)
    .join("");

  container.innerHTML = `
    <div class="diagram">
      <div class="diagram__bar">
        <span class="diagram__title">${escapeHtml(options.title || system.name)}</span>
        ${flowButtons}
      </div>
      <div class="diagram__canvas">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(system.name)} diagram">
          ${edgePaths}
          ${system.boxes.map(drawBox).join("")}
          <circle class="packet" r="6" opacity="0"></circle>
        </svg>
      </div>
      <ol class="log" aria-live="polite">
        <li class="time">Press one of the buttons above to run a request.</li>
      </ol>
    </div>`;

  const svg = container.querySelector("svg");
  const log = container.querySelector(".log");
  const packet = svg.querySelector(".packet");
  let runId = 0;

  // clicking a box
  function selectBox(id) {
    svg.querySelectorAll(".box").forEach((g) => g.classList.toggle("box--selected", g.dataset.box === id));
    if (options.onSelect) options.onSelect(boxes[id]);
  }

  svg.addEventListener("click", (e) => {
    const g = e.target.closest(".box");
    if (g) selectBox(g.dataset.box);
  });

  svg.addEventListener("keydown", (e) => {
    const g = e.target.closest(".box");
    if (g && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      selectBox(g.dataset.box);
    }
  });

  // move the packet along an edge
  function animateAlong(path, reverse, duration) {
    return new Promise((resolve) => {
      if (reducedMotion) return resolve();

      const length = path.getTotalLength();
      const start = performance.now();
      packet.setAttribute("opacity", "1");

      function frame(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const point = path.getPointAtLength((reverse ? 1 - eased : eased) * length);
        packet.setAttribute("cx", point.x);
        packet.setAttribute("cy", point.y);
        if (t < 1) requestAnimationFrame(frame);
        else resolve();
      }
      requestAnimationFrame(frame);
    });
  }

  const wait = (ms) => new Promise((r) => setTimeout(r, reducedMotion ? 0 : ms));

  function addLogLine(ms, where, message, ok) {
    const name = where.length > 16 ? where.slice(0, 15) + "." : where;
    const li = document.createElement("li");
    li.innerHTML =
      `<span class="time">+${String(ms).padStart(3, " ")}ms</span>  ` +
      `<span class="where">${escapeHtml(name.padEnd(17, " "))}</span>` +
      `<span class="${ok ? "ok" : ""}">${escapeHtml(message)}</span>`;
    log.appendChild(li);
    log.scrollTop = log.scrollHeight;
  }

  async function run(index) {
    const myRun = ++runId;
    const flow = system.flows[index];
    let elapsed = 0;

    container.querySelectorAll("[data-flow]").forEach((b) => b.classList.toggle("active", Number(b.dataset.flow) === index));
    svg.querySelectorAll(".edge").forEach((p) => p.classList.remove("edge--active", "edge--done"));
    log.innerHTML = "";

    for (const [edgeId, message, reverse, last] of flow.steps) {
      if (myRun !== runId) return; // another flow was started

      const [, from, to] = edges[edgeId];
      const target = reverse ? from : to;
      const path = svg.querySelector(`[data-edge="${edgeId}"]`);

      path.classList.add("edge--active");
      await animateAlong(path, reverse, 550);
      if (myRun !== runId) return;
      path.classList.replace("edge--active", "edge--done");

      const g = svg.querySelector(`[data-box="${target}"]`);
      g.classList.add("box--hit");
      setTimeout(() => g.classList.remove("box--hit"), 450);

      // fake but stable timings so the log looks realistic
      elapsed += 3 + ((edgeId.charCodeAt(0) * 7 + message.length) % 17);
      addLogLine(elapsed, boxes[target].title, message, last);
      await wait(120);
    }
    packet.setAttribute("opacity", "0");
  }

  container.querySelectorAll("[data-flow]").forEach((b) => {
    b.addEventListener("click", () => run(Number(b.dataset.flow)));
  });

  return {
    run,
    stop() { runId++; },
  };
}
