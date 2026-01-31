const fields = ["sleep","study","english","sport","recovery","nutrition","focus"];

const scoreEl = document.getElementById("score");
const resultEl = document.getElementById("result");
const notesEl = document.getElementById("notes");
const notesListEl = document.getElementById("notesList");
const weeklyAvgEl = document.getElementById("weeklyAvg");
const clearBtn = document.getElementById("clearBtn");

const today = new Date().toLocaleDateString();
document.getElementById("date").textContent = today;

const data = JSON.parse(localStorage.getItem("trackerData")) || [];
let chart;

/* ===== LIMIT 0–10 ===== */
fields.forEach(id => {
  const input = document.getElementById(id);
  input.addEventListener("input", () => {
    if (input.value === "") return;
    input.value = Math.max(0, Math.min(10, Number(input.value)));
  });
});

/* ===== ENTER → NEXT ===== */
document.addEventListener("keydown", e => {
  if (e.key !== "Enter") return;
  const el = document.activeElement;
  if (!el || el.tagName !== "INPUT") return;

  e.preventDefault();
  const i = fields.indexOf(el.id);
  if (i === -1) return;

  i < fields.length - 1
    ? document.getElementById(fields[i + 1]).focus()
    : document.getElementById("saveBtn").click();
});

/* ===== SAVE DAY ===== */
document.getElementById("saveBtn").onclick = () => {
  let sum = 0;
  let count = 0;

  fields.forEach(id => {
    const v = Number(document.getElementById(id).value);
    if (!isNaN(v)) {
      sum += v;
      count++;
    }
  });

  if (!count) return;

  data.push({
    date: today,
    score: +(sum / count).toFixed(1),
    notes: notesEl.value
  });

  localStorage.setItem("trackerData", JSON.stringify(data));
  notesEl.value = "";
  updateUI();
};

/* ===== SAVE NOTE ONLY ===== */
document.getElementById("saveNoteBtn").onclick = () => {
  if (!notesEl.value.trim()) return;

  data.push({
    date: today,
    score: null,
    notes: notesEl.value
  });

  localStorage.setItem("trackerData", JSON.stringify(data));
  notesEl.value = "";
  renderNotes();
};

/* ===== CLEAR ===== */
clearBtn.onclick = () => {
  if (!confirm("Delete all data?")) return;
  localStorage.removeItem("trackerData");
  data.length = 0;
  updateUI();
};

/* ===== UI ===== */
function updateUI() {
  renderScore();
  renderNotes();
  renderWeeklyAvg();
  renderChart();
}

function renderScore() {
  const last = data[data.length - 1];
  if (!last || last.score === null) return;

  scoreEl.textContent = last.score;
  resultEl.style.background =
    last.score >= 8 ? "#62ff57" :
    last.score >= 6 ? "#f9fd25" :
                      "#ff3f3f";
}

function renderNotes() {
  notesListEl.innerHTML = "";
  data.forEach((d, i) => {
    if (!d.notes) return;
    const li = document.createElement("li");
    li.textContent = `${d.date}: ${d.notes}`;
    const del = document.createElement("button");
    del.textContent = "✖";
    del.onclick = () => {
      data.splice(i, 1);
      localStorage.setItem("trackerData", JSON.stringify(data));
      updateUI();
    };
    li.appendChild(del);
    notesListEl.appendChild(li);
  });
}

function renderWeeklyAvg() {
  const last7 = data.filter(d => d.score !== null).slice(-7);
  if (!last7.length) return (weeklyAvgEl.textContent = "—");
  weeklyAvgEl.textContent = (
    last7.reduce((s,d)=>s+d.score,0) / last7.length
  ).toFixed(1);
}

function renderChart() {
  const valid = data.filter(d => d.score !== null);
  if (!valid.length) return;

  if (chart) chart.destroy();

  chart = new Chart(document.getElementById("chart"), {
    type: "line",
    data: {
      labels: valid.map(d => d.date),
      datasets: [{
        label: "Day Score",
        data: valid.map(d => d.score),
        borderWidth: 2,
        tension: 0.3,
        pointRadius: 4
      }]
    },
    options: {
      scales: {
        y: { min: 0, max: 10 }
      }
    }
  });
}

/* ===== THEME ===== */
const toggle = document.getElementById("themeToggle");
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  toggle.checked = true;
}
toggle.onchange = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme",
    document.body.classList.contains("dark") ? "dark" : "light");
};

updateUI();
