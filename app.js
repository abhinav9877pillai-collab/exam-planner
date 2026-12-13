/* app.js: rendering, saved progress, timer, reminders, export and import.
   Data comes from schedule.js. */

const STORAGE_KEY = "exam-planner-v1";
const REMINDER_HOURS = [8, 14, 19];
const WORK_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

/* ---------- Saved state ---------- */

const state = loadState();

function loadState() {
  const empty = { sessions: {}, modules: {}, notes: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return saved ? { ...empty, ...saved } : empty;
  } catch (error) {
    console.warn("Could not read saved data:", error);
    return empty;
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Could not save data:", error);
  }
}

/* ---------- Helpers ---------- */

const $ = (selector) => document.querySelector(selector);

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else node.setAttribute(key, value);
  }
  for (const child of [].concat(children)) {
    if (child) node.append(child);
  }
  return node;
}

function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function daysBetween(fromKey, toKey) {
  return Math.round((parseKey(toKey) - parseKey(fromKey)) / 86400000);
}

function formatDay(key) {
  return parseKey(key).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

function allDates() {
  return [...new Set(SESSIONS.map((s) => s.date))].sort();
}

function nextExam(fromKey) {
  return EXAMS.find((exam) => exam.date >= fromKey) || null;
}

/* ---------- Toast messages ---------- */

let toastTimer = null;

function toast(message) {
  const box = $("#toast");
  box.textContent = message;
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { box.hidden = true; }, 4000);
}

/* ---------- Progress ---------- */

function sessionTotals() {
  const total = SESSIONS.length;
  const done = SESSIONS.filter((s) => state.sessions[s.id]).length;
  const hoursTotal = SESSIONS.reduce((sum, s) => sum + s.hours, 0);
  const hoursDone = SESSIONS.filter((s) => state.sessions[s.id]).reduce((sum, s) => sum + s.hours, 0);
  return { done, total, hoursDone, hoursTotal };
}

function renderOverall() {
  const { done, total, hoursDone, hoursTotal } = sessionTotals();
  const percent = hoursTotal ? Math.round((hoursDone / hoursTotal) * 100) : 0;
  $("#overall-text").textContent = `${done} of ${total} sessions done`;
  $("#overall-bar").style.width = `${percent}%`;
}

/* ---------- Countdown and today ---------- */

function renderCountdown(today) {
  const exam = nextExam(today);
  const number = $("#count-number");
  const label = $("#count-label");

  if (!exam) {
    number.textContent = "0";
    label.textContent = "All exams are finished.";
    return;
  }

  const days = daysBetween(today, exam.date);
  const name = SUBJECTS[exam.subject].name;
  number.textContent = String(days);

  if (days === 0) {
    label.textContent = `Exam today: ${name}, ${exam.time}`;
  } else {
    label.textContent = `${days === 1 ? "day" : "days"} until ${name} (${formatDay(exam.date)}, ${exam.time})`;
  }
}

function renderToday(today) {
  $("#today-date").textContent = parseKey(today).toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long",
  });

  const list = $("#today-list");
  const empty = $("#today-empty");
  const sessions = SESSIONS.filter((s) => s.date === today);

  list.replaceChildren();

  if (sessions.length === 0) {
    const next = SESSIONS.find((s) => s.date > today);
    empty.hidden = false;
    empty.textContent = next
      ? `No sessions today. Next: ${next.title} on ${formatDay(next.date)}.`
      : "No sessions left in the plan.";
    return;
  }

  empty.hidden = true;
  sessions.forEach((s) => list.append(buildSessionItem(s, { idPrefix: "today" })));
}

/* ---------- Calendar ---------- */

function renderCalendar() {
  const grid = $("#calendar");
  grid.replaceChildren();

  const dates = allDates();
  const start = parseKey(dates[0]);
  const end = parseKey(dates[dates.length - 1]);

  for (let i = 0; i < start.getDay(); i++) {
    grid.append(el("div", { class: "cell blank" }));
  }

  for (let day = new Date(start); day <= end; day.setDate(day.getDate() + 1)) {
    grid.append(buildDayCell(todayKey(day)));
  }
}

function buildDayCell(key) {
  const date = parseKey(key);
  const sessions = SESSIONS.filter((s) => s.date === key);
  const exam = EXAMS.find((e) => e.date === key);
  const doneCount = sessions.filter((s) => state.sessions[s.id]).length;

  const firstColor = sessions.length
    ? SUBJECTS[sessions[0].subject].color
    : exam ? SUBJECTS[exam.subject].color : "var(--line)";

  const cell = el("div", { class: "cell", tabindex: "0", role: "button", "aria-label": `Go to ${formatDay(key)}` });
  cell.style.setProperty("--accent", firstColor);
  if (key === todayKey()) cell.classList.add("is-today");
  if (exam) cell.classList.add("is-exam");

  cell.append(
    el("div", { class: "cell-date" }, [
      el("span", { class: "num", text: String(date.getDate()) }),
      el("span", { class: "mon", text: date.toLocaleDateString("en-IN", { month: "short" }) }),
    ])
  );

  if (exam) {
    cell.append(el("div", { class: "exam-tag", text: `EXAM: ${SUBJECTS[exam.subject].name}` }));
    cell.append(el("div", { class: "exam-time", text: exam.time }));
  }

  sessions.forEach((s) => {
    const item = el("div", { class: "cell-item" + (state.sessions[s.id] ? " done" : ""), text: s.title });
    item.style.setProperty("--accent", SUBJECTS[s.subject].color);
    cell.append(item);
  });

  if (sessions.length) {
    cell.append(el("div", { class: "cell-foot", text: `${doneCount} of ${sessions.length} done` }));
  }

  const jump = () => {
    document.getElementById(`day-${key}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  cell.addEventListener("click", jump);
  cell.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      jump();
    }
  });

  return cell;
}

/* ---------- Session items ---------- */

function buildSessionItem(session, options = {}) {
  const subject = SUBJECTS[session.subject];
  const done = Boolean(state.sessions[session.id]);
  const checkboxId = `${options.idPrefix || "list"}-${session.id}`;

  const item = el("li", { class: "session" + (done ? " done" : "") });
  item.style.setProperty("--accent", subject.color);

  const checkbox = el("input", { type: "checkbox", id: checkboxId });
  checkbox.checked = done;
  checkbox.addEventListener("change", () => {
    state.sessions[session.id] = checkbox.checked;
    saveState();
    renderAll();
  });

  const moduleNames = (session.modules || []).map((n) => subject.modules[n - 1]).filter(Boolean);
  const meta = [`${session.hours} h`];
  if (moduleNames.length) meta.push(moduleNames.join(", "));

  const text = el("div", { class: "session-text" }, [
    el("label", { class: "session-title", for: checkboxId, text: session.title }),
    el("p", { class: "session-meta", text: meta.join(" · ") }),
  ]);

  item.append(checkbox, text);

  if (options.withNotes) {
    const notes = el("textarea", { rows: "2", placeholder: "Notes for this session" });
    notes.value = state.notes[session.id] || "";
    notes.addEventListener("input", () => {
      state.notes[session.id] = notes.value;
      saveState();
    });
    item.append(notes);
  }

  return item;
}

function renderSessionList() {
  const container = $("#session-list");
  container.replaceChildren();

  allDates().forEach((key) => {
    const group = el("section", { class: "day-group", id: `day-${key}` });
    group.append(el("h3", { text: formatDay(key) }));

    const exam = EXAMS.find((e) => e.date === key);
    if (exam) {
      group.append(el("p", { class: "exam-note", text: `Exam: ${SUBJECTS[exam.subject].name}, ${exam.time}` }));
    }

    const list = el("ul", { class: "session-items" });
    SESSIONS.filter((s) => s.date === key).forEach((s) => {
      list.append(buildSessionItem(s, { withNotes: true, idPrefix: "list" }));
    });

    group.append(list);
    container.append(group);
  });
}

/* ---------- Subject cards ---------- */

function buildSubjectCard(key) {
  const subject = SUBJECTS[key];
  const done = subject.modules.filter((_, i) => state.modules[`${key}:${i + 1}`]).length;
  const total = subject.modules.length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  const card = el("article", { class: "subject-card" });
  card.style.setProperty("--accent", subject.color);

  const bar = el("span");
  bar.style.width = `${percent}%`;

  const moduleList = el("ul", { class: "modules" });
  subject.modules.forEach((name, index) => {
    const number = index + 1;
    const storageKey = `${key}:${number}`;
    const id = `m-${key}-${number}`;

    const checkbox = el("input", { type: "checkbox", id });
    checkbox.checked = Boolean(state.modules[storageKey]);
    checkbox.addEventListener("change", () => {
      state.modules[storageKey] = checkbox.checked;
      saveState();
      renderAll();
    });

    moduleList.append(el("li", {}, [checkbox, el("label", { for: id, text: `${number}. ${name}` })]));
  });

  const videoList = el("ul", { class: "videos" });
  subject.videos.forEach((video) => {
    const link = el("a", { href: video.url, target: "_blank", rel: "noopener noreferrer", text: video.label });
    videoList.append(el("li", {}, [link, el("span", { class: "source", text: ` (${video.source})` })]));
  });

  card.append(
    el("div", { class: "subject-head" }, [
      el("h3", { text: subject.name }),
      el("span", { class: "code", text: subject.code }),
    ]),
    el("p", { class: "subject-count", text: `${done} of ${total} modules done` }),
    el("div", { class: "meter" }, bar),
    moduleList,
    el("h4", { text: "Recommended videos" }),
    videoList
  );

  return card;
}

function renderSubjects() {
  const grid = $("#subject-grid");
  grid.replaceChildren(...Object.keys(SUBJECTS).map(buildSubjectCard));
}

/* ---------- Focus timer ---------- */

const pomo = { mode: "work", left: WORK_SECONDS, timer: null };

function renderTimer() {
  const minutes = String(Math.floor(pomo.left / 60)).padStart(2, "0");
  const seconds = String(pomo.left % 60).padStart(2, "0");
  $("#pomo-time").textContent = `${minutes}:${seconds}`;
  $("#pomo-mode").textContent = pomo.mode === "work" ? "Focus" : "Break";
  $("#pomo-toggle").textContent = pomo.timer ? "Pause" : "Start";
}

function tickTimer() {
  pomo.left -= 1;
  if (pomo.left <= 0) {
    pomo.mode = pomo.mode === "work" ? "break" : "work";
    pomo.left = pomo.mode === "work" ? WORK_SECONDS : BREAK_SECONDS;
    notify(pomo.mode === "work" ? "Break over. Back to focus." : "Focus block done. Take a 5 minute break.");
  }
  renderTimer();
}

function toggleTimer() {
  if (pomo.timer) {
    clearInterval(pomo.timer);
    pomo.timer = null;
  } else {
    pomo.timer = setInterval(tickTimer, 1000);
  }
  renderTimer();
}

function resetTimer() {
  clearInterval(pomo.timer);
  pomo.timer = null;
  pomo.mode = "work";
  pomo.left = WORK_SECONDS;
  renderTimer();
}

/* ---------- Notifications and reminders ---------- */

function notify(message) {
  toast(message);
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("Exam Planner", { body: message });
  }
}

const firedReminders = new Set();
let reminderInterval = null;

function checkReminders() {
  const now = new Date();
  if (now.getMinutes() !== 0 || !REMINDER_HOURS.includes(now.getHours())) return;

  const today = todayKey(now);
  const key = `${today}-${now.getHours()}`;
  if (firedReminders.has(key)) return;
  firedReminders.add(key);

  const left = SESSIONS.filter((s) => s.date === today && !state.sessions[s.id]).length;
  if (left > 0) notify(`${left} session${left === 1 ? "" : "s"} left today.`);
}

function startReminders() {
  if (reminderInterval) return;
  reminderInterval = setInterval(checkReminders, 60 * 1000);
  checkReminders();
}

async function toggleReminders() {
  if (!("Notification" in window)) {
    toast("This browser does not support notifications.");
    return;
  }

  if (Notification.permission !== "granted") {
    const result = await Notification.requestPermission();
    if (result !== "granted") {
      toast("Allow notifications in your browser to turn reminders on.");
      return;
    }
  }

  startReminders();
  toast(`Reminders are on at ${REMINDER_HOURS.map((h) => `${h}:00`).join(", ")}.`);
}

/* ---------- Export, import, reset ---------- */

function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = el("a", { href: url, download: `exam-planner-${todayKey()}.json` });
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  toast("Progress exported.");
}

function importData(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      Object.assign(state.sessions, data.sessions || {});
      Object.assign(state.modules, data.modules || {});
      Object.assign(state.notes, data.notes || {});
      saveState();
      renderAll();
      toast("Progress imported.");
    } catch (error) {
      toast("That file is not a valid progress file.");
    }
  };
  reader.readAsText(file);
}

function resetAll() {
  if (!window.confirm("Clear all ticks, module progress and notes? This cannot be undone.")) return;
  state.sessions = {};
  state.modules = {};
  state.notes = {};
  saveState();
  renderAll();
  toast("Progress cleared.");
}

/* ---------- Render everything ---------- */

let lastRenderedDay = todayKey();

function renderAll() {
  const today = todayKey();
  lastRenderedDay = today;
  renderOverall();
  renderCountdown(today);
  renderToday(today);
  renderCalendar();
  renderSessionList();
  renderSubjects();
}

/* ---------- Start up ---------- */

document.addEventListener("DOMContentLoaded", () => {
  renderAll();
  renderTimer();

  $("#pomo-toggle").addEventListener("click", toggleTimer);
  $("#pomo-reset").addEventListener("click", resetTimer);
  $("#reminder-btn").addEventListener("click", toggleReminders);
  $("#export-btn").addEventListener("click", exportData);
  $("#import-btn").addEventListener("click", () => $("#import-file").click());
  $("#import-file").addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (file) importData(file);
    event.target.value = "";
  });
  $("#print-btn").addEventListener("click", () => window.print());
  $("#reset-btn").addEventListener("click", resetAll);

  if ("Notification" in window && Notification.permission === "granted") {
    startReminders();
  }

  // Refresh the countdown and today panel when the date changes.
  setInterval(() => {
    if (todayKey() !== lastRenderedDay) renderAll();
  }, 60 * 1000);
});