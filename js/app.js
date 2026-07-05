// Windmill · Performance Reviews in Slack — full static product prototype.
// A guided, navigable tour: ← / → (or the tour bar) step through the whole
// product, with the AI (Windy) ↔ human moments and Lottie animations playing
// at each stop. Everything is static & self-contained — no backend.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ---------------- element refs ----------------
const views = $("#views");
const modal = $("#reviewModal");
const modalBody = $("#modalBody");
const modalFoot = $("#modalFoot");
const confettiOverlay = $("#confettiOverlay");
const confettiPlayer = $("#confettiPlayer");

const headIcon = $("#headIcon");
const headName = $("#headName");
const headSub = $("#headSub");
const composerInput = $("#composerInput");

let timers = []; // per-scene timeouts, cleared on navigation
const after = (ms, fn) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

// ---------------- low-level helpers ----------------
function showView(name) {
  $$(".view", views).forEach((v) => (v.hidden = v.dataset.view !== name));
  views.scrollTop = 0;
}
function setChannel({ icon, name, sub, sb }) {
  headIcon.textContent = icon;
  headName.innerHTML = name;
  headSub.textContent = sub;
  $$(".sb-item").forEach((i) => i.classList.toggle("sb-item--active", i.dataset.sb === sb));
  if (composerInput) composerInput.placeholder = "Message " + (sub ? headName.textContent.replace(/APP/i, "").trim() : "");
}
function showStep(name) {
  $$(".step", modalBody).forEach((s) => (s.hidden = s.dataset.step !== name));
}
function openModal() { showStep("form"); modalFoot.hidden = false; modal.hidden = false; }
function closeModal() { modal.hidden = true; }

function play(el) { try { el.stop(); el.play(); } catch (_) {} }

function fireConfetti() {
  confettiOverlay.hidden = false;
  play(confettiPlayer);
  after(2300, () => (confettiOverlay.hidden = true));
}

function paintStars(group, n) {
  $$(".star", group).forEach((s, i) => s.classList.toggle("is-on", i < n));
  group.dataset.value = n;
}

// reset everything mutable so scenes are replayable in any order
function resetAll() {
  clearTimers();
  closeModal();
  confettiOverlay.hidden = true;
  $("#draftMsg").hidden = true;
  $("#typingRow").hidden = false;
  $("#draftText").hidden = true;
  $("#submittedMsg").hidden = true;
  const status = $("#cardStatus");
  if (status) { status.className = "pill pill--warn"; status.textContent = "Not started"; }
  $$(".rating").forEach((g) => paintStars(g, 0));
  $("#wins").value = "";
  $("#growth").value = "";
  $$(".pulse__btn").forEach((b) => b.classList.remove("is-picked"));
  $("#pulseHint").textContent = "Anonymous · rolls up to team trends";
}

// ---------------- the AI draft sequence (reused by tour) ----------------
function runDraft() {
  const draftMsg = $("#draftMsg");
  draftMsg.hidden = false;
  $("#typingRow").hidden = false;
  $("#draftText").hidden = true;
  draftMsg.scrollIntoView({ behavior: "smooth", block: "end" });
  after(2400, () => {
    $("#typingRow").hidden = true;
    $("#draftText").hidden = false;
    if (!$("#wins").value)
      $("#wins").value = "Shipped the Q2 onboarding revamp; lorem ipsum dolor sit amet, raising activation ~12%.";
    if (!$("#growth").value)
      $("#growth").value = "Delegate earlier on cross-team work — ut enim ad minim veniam, quis nostrud.";
    draftMsg.scrollIntoView({ behavior: "smooth", block: "end" });
  });
}

// ---------------- the submit sequence ----------------
function runSubmit() {
  if (modal.hidden) openModal();
  // make sure the human input is visible (stars + draft) before submitting
  paintStars($('.rating[data-name="impact"]'), 5);
  paintStars($('.rating[data-name="collab"]'), 4);
  if (!$("#wins").value) $("#wins").value = "Shipped the Q2 onboarding revamp; lorem ipsum dolor sit amet, raising activation ~12%.";
  after(700, () => {
    modalFoot.hidden = true;
    showStep("submitting");
    after(1700, () => {
      showStep("done");
      play($("#donePlayer"));
      fireConfetti();
      const status = $("#cardStatus");
      if (status) { status.className = "pill pill--ok"; status.textContent = "Submitted"; }
      $("#submittedMsg").hidden = false;
      after(2600, closeModal);
    });
  });
}

// ============================================================
//                      THE TOUR
// ============================================================
const SCENES = [
  {
    title: "Windy kicks off the cycle",
    desc: "A performance review lands right in Slack — no new app to learn.",
    enter() {
      setChannel({ icon: "🪁", name: 'Windy <span class="tag tag--app">APP</span>', sub: "Your performance review copilot · gowindmill.com", sb: "windy" });
      showView("windy");
    },
  },
  {
    title: "Windy drafts from your work",
    desc: "AI reads your context graph — 142 signals across Slack, GitHub & Linear — and drafts the review.",
    enter() {
      setChannel({ icon: "🪁", name: 'Windy <span class="tag tag--app">APP</span>', sub: "Your performance review copilot · gowindmill.com", sb: "windy" });
      showView("windy");
      runDraft();
    },
  },
  {
    title: "The human stays in control",
    desc: "You open the review, edit Windy's draft, and rate each competency. AI assists — you decide.",
    enter() {
      setChannel({ icon: "🪁", name: 'Windy <span class="tag tag--app">APP</span>', sub: "Your performance review copilot · gowindmill.com", sb: "windy" });
      showView("windy");
      $("#draftMsg").hidden = false; $("#typingRow").hidden = true; $("#draftText").hidden = false;
      openModal();
      after(500, () => paintStars($('.rating[data-name="impact"]'), 5));
      after(800, () => paintStars($('.rating[data-name="collab"]'), 4));
      if (!$("#wins").value) $("#wins").value = "Shipped the Q2 onboarding revamp; lorem ipsum dolor sit amet, raising activation ~12%.";
      if (!$("#growth").value) $("#growth").value = "Delegate earlier on cross-team work — ut enim ad minim veniam, quis nostrud.";
    },
    exit() { closeModal(); },
  },
  {
    title: "One click to submit 🎉",
    desc: "Submit, and Windy celebrates, files it, and notifies your manager — confetti included.",
    enter() {
      setChannel({ icon: "🪁", name: 'Windy <span class="tag tag--app">APP</span>', sub: "Your performance review copilot · gowindmill.com", sb: "windy" });
      showView("windy");
      $("#draftMsg").hidden = false; $("#typingRow").hidden = true; $("#draftText").hidden = false;
      runSubmit();
    },
    exit() { closeModal(); confettiOverlay.hidden = true; },
  },
  {
    title: "360° feedback, gathered for you",
    desc: "Windy requests and chases peer feedback automatically, then anonymizes it in your summary.",
    enter() {
      setChannel({ icon: "🪁", name: 'Windy <span class="tag tag--app">APP</span>', sub: "Your performance review copilot · gowindmill.com", sb: "windy" });
      showView("feedback");
    },
  },
  {
    title: "Continuous 1:1s & goals",
    desc: "Every week, Windy drafts a 1:1 agenda and keeps goals on track — performance isn't once a year.",
    enter() {
      setChannel({ icon: "", name: '<span class="sb-presence sb-presence--on" style="display:inline-block;margin-right:6px"></span> Jordan Avery', sub: "Your manager · Engineering", sb: "jordan" });
      headIcon.textContent = "🧑‍💼";
      showView("checkin");
    },
  },
  {
    title: "Pulse surveys, in-channel",
    desc: "10-second weekly check-ins roll up into team trends. Try clicking a face →",
    enter() {
      setChannel({ icon: "#", name: "people-ops", sub: "23 members · weekly pulse", sb: "people-ops" });
      showView("pulse");
    },
  },
  {
    title: "Calibration with the full picture",
    desc: "Managers calibrate on a team heatmap built from real signals — fair, fast, flag-free.",
    enter() {
      setChannel({ icon: "#", name: "q2-calibration", sub: "8 members · private", sb: "calibration" });
      showView("calibration");
    },
  },
  {
    title: "The context graph for your people",
    desc: "Self-review, 360°, and calibration — done in Slack, 90% faster. That's Windmill.",
    enter() {
      setChannel({ icon: "🪁", name: 'Windy <span class="tag tag--app">APP</span>', sub: "Q2 2026 · complete", sb: "windy" });
      showView("scorecard");
      play($("#wrapPlayer"));
    },
  },
];

let idx = 0;
let auto = false;
let autoTimer = null;

const tourStep = $("#tourStep");
const tourTitle = $("#tourTitle");
const tourDesc = $("#tourDesc");
const tourDots = $("#tourDots");
const prevBtn = $("#prevBtn");
const nextBtn = $("#nextBtn");
const autoBtn = $("#autoBtn");

// build dots
SCENES.forEach((_, i) => {
  const d = document.createElement("i");
  d.addEventListener("click", () => goto(i));
  tourDots.appendChild(d);
});

function goto(n) {
  if (n < 0 || n >= SCENES.length) return;
  const prev = SCENES[idx];
  if (prev && prev.exit) prev.exit();
  resetAll();
  idx = n;
  const scene = SCENES[idx];
  scene.enter();
  // caption
  tourStep.textContent = `${idx + 1} / ${SCENES.length}`;
  tourTitle.textContent = scene.title;
  tourDesc.textContent = scene.desc;
  $$("i", tourDots).forEach((d, i) => d.classList.toggle("on", i === idx));
  prevBtn.disabled = idx === 0;
  nextBtn.disabled = idx === SCENES.length - 1;
}

function next() { if (idx < SCENES.length - 1) goto(idx + 1); else if (auto) toggleAuto(); }
function prev() { goto(idx - 1); }

function toggleAuto() {
  auto = !auto;
  autoBtn.textContent = auto ? "⏸ Pause" : "▶ Auto";
  autoBtn.classList.toggle("is-playing", auto);
  if (auto) {
    if (idx === SCENES.length - 1) goto(0);
    scheduleAuto();
  } else if (autoTimer) {
    clearTimeout(autoTimer);
  }
}
function scheduleAuto() {
  if (!auto) return;
  if (autoTimer) clearTimeout(autoTimer);
  autoTimer = setTimeout(() => {
    if (!auto) return;
    if (idx >= SCENES.length - 1) { toggleAuto(); return; }
    next();
    scheduleAuto();
  }, 4600);
}

// ---------------- wiring ----------------
prevBtn.addEventListener("click", prev);
nextBtn.addEventListener("click", next);
autoBtn.addEventListener("click", toggleAuto);
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") next();
  else if (e.key === "ArrowLeft") prev();
  else if (e.key === "Escape" && !modal.hidden) closeModal();
});

// direct interactivity (so manual clicking also works, not just the tour)
$("#startReviewBtn").addEventListener("click", openModal);
$("#draftBtn").addEventListener("click", runDraft);
$("#closeModalBtn").addEventListener("click", closeModal);
$("#cancelBtn").addEventListener("click", closeModal);
$("#submitBtn").addEventListener("click", runSubmit);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

// star ratings (manual)
$$(".rating").forEach((group) => {
  const stars = $$(".star", group);
  stars.forEach((star) => {
    star.addEventListener("mouseenter", () => stars.forEach((s, i) => s.classList.toggle("is-on", i < +star.dataset.v)));
    star.addEventListener("mouseleave", () => paintStars(group, +(group.dataset.value || 0)));
    star.addEventListener("click", () => paintStars(group, +star.dataset.v));
  });
});

// pulse survey
$$(".pulse__btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    $$(".pulse__btn").forEach((b) => b.classList.remove("is-picked"));
    btn.classList.add("is-picked");
    $("#pulseHint").textContent = "Thanks! Logged anonymously 🎉";
  });
});

// sidebar items jump to the matching scene
const SB_TO_SCENE = { windy: 0, feedback: 4, jordan: 5, "people-ops": 6, calibration: 7 };
$$(".sb-item").forEach((item) => {
  item.addEventListener("click", () => {
    const s = SB_TO_SCENE[item.dataset.sb];
    if (s !== undefined) goto(s);
  });
});

// start
goto(0);
