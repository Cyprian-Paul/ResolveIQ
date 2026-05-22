// ═══════════════════════════════════════════════════
//  RESOLVEIQ — IT Support Tracker
// ═══════════════════════════════════════════════════

// ── SEED DATA ──
let tickets = [
  { id: "TKT-001", title: "Laptop won't connect to VPN", requester: "James Omondi",    dept: "Finance",    category: "Network",              priority: "high",     status: "open",        assigned: "Alice N.",  desc: "User reports that VPN client throws error code 800 after the recent Windows update. Affects working from home.",         date: "2026-05-18" },
  { id: "TKT-002", title: "Outlook not syncing emails",   requester: "Sarah Kimani",    dept: "HR",         category: "Email",                priority: "medium",   status: "in-progress", assigned: "Bob K.",    desc: "Outlook desktop app stopped syncing after password reset. Mobile app works fine. All email folders appear empty.",      date: "2026-05-18" },
  { id: "TKT-003", title: "Printer offline on 2nd floor", requester: "David Mwangi",   dept: "Operations", category: "Hardware",             priority: "low",      status: "resolved",    assigned: "Alice N.",  desc: "HP LaserJet 402 on the 2nd floor showing offline status. Already tried restarting. Other printers are fine.",           date: "2026-05-17" },
  { id: "TKT-004", title: "Ransomware warning popup",     requester: "Grace Wanjiku",   dept: "Executive",  category: "Security",            priority: "critical", status: "open",        assigned: "Bob K.",    desc: "User received suspicious popup claiming files are encrypted. Machine has been isolated from the network immediately.",   date: "2026-05-19" },
  { id: "TKT-005", title: "No access to shared drive",    requester: "Peter Otieno",    dept: "Sales",      category: "Access / Permissions",priority: "high",     status: "in-progress", assigned: "Carol M.",  desc: "New hire cannot access the shared Sales drive. IT admin account confirmed provisioned but permissions not applied.",     date: "2026-05-16" },
  { id: "TKT-006", title: "Zoom crashes mid-meeting",     requester: "Linda Chebet",    dept: "Marketing",  category: "Software",            priority: "medium",   status: "open",        assigned: "Carol M.",  desc: "Zoom version 5.17 crashes exactly 30 minutes into every meeting. Reinstalling did not help. Affects presentation flow.", date: "2026-05-15" },
  { id: "TKT-007", title: "Keyboard keys not responding", requester: "Tom Njoroge",     dept: "IT",         category: "Hardware",            priority: "low",      status: "closed",      assigned: "Alice N.",  desc: "Several keys on the keyboard stopped working after a coffee spill. Replacement keyboard has been issued.",               date: "2026-05-14" },
  { id: "TKT-008", title: "MFA code not arriving",        requester: "Amina Hassan",    dept: "Finance",    category: "Access / Permissions",priority: "high",     status: "open",        assigned: "",          desc: "User not receiving MFA SMS codes. Cannot log into accounting system. Phone number confirmed correct on the portal.",     date: "2026-05-19" },
  { id: "TKT-009", title: "Slow internet on floor 3",     requester: "Kevin Ngugi",     dept: "Operations", category: "Network",             priority: "medium",   status: "in-progress", assigned: "Bob K.",    desc: "Multiple users on floor 3 reporting very slow internet speeds since Monday morning. Speed test shows 2Mbps vs 100Mbps.", date: "2026-05-17" },
  { id: "TKT-010", title: "Software license expired",     requester: "Fatuma Abdi",     dept: "HR",         category: "Software",            priority: "medium",   status: "resolved",    assigned: "Carol M.",  desc: "Adobe Acrobat Pro license expired. User cannot create or edit PDFs. License renewal requested from procurement.",        date: "2026-05-13" },
];

let currentModalId = null;
let searchQuery = "";

// ── AUTH ──
function doLogin() {
  const email = document.getElementById("login-email").value.trim();
  const pass  = document.getElementById("login-password").value.trim();
  const err   = document.getElementById("login-err");
  if (email === "admin@company.com" && pass === "admin123") {
    err.classList.add("hidden");
    document.getElementById("login-page").classList.remove("active");
    document.getElementById("app-page").classList.add("active");
    initApp();
  } else {
    err.classList.remove("hidden");
  }
}

document.addEventListener("keydown", e => {
  if (e.key === "Enter" && document.getElementById("login-page").classList.contains("active")) doLogin();
});

function doLogout() {
  document.getElementById("app-page").classList.remove("active");
  document.getElementById("login-page").classList.add("active");
  document.getElementById("login-email").value = "";
  document.getElementById("login-password").value = "";
}

// ── APP INIT ──
function initApp() {
  setDateDisplay();
  setupNav();
  renderAll();
}

function setDateDisplay() {
  const now = new Date();
  document.getElementById("date-display").textContent =
    now.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric" });
}

function renderAll() {
  renderKPIs();
  renderCategoryChart();
  renderPriorityDonut();
  renderRecentTickets();
  renderAllTickets();
  renderReport();
  updateNavCount();
}

// ── NAV ──
function setupNav() {
  document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => switchView(link.dataset.view));
  });
}

function switchView(viewId) {
  document.querySelectorAll(".nav-link").forEach(l => l.classList.remove("active"));
  const activeLink = document.querySelector(`.nav-link[data-view="${viewId}"]`);
  if (activeLink) activeLink.classList.add("active");

  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  const target = document.getElementById("view-" + viewId);
  if (target) target.classList.add("active");

  const titles = { dashboard: "Dashboard", "new-ticket": "New Ticket", "all-tickets": "All Tickets", report: "Report" };
  document.getElementById("view-title").textContent = titles[viewId] || viewId;

  if (viewId === "all-tickets") renderAllTickets();
  if (viewId === "report") renderReport();
}

function updateNavCount() {
  const open = tickets.filter(t => t.status === "open" || t.status === "in-progress").length;
  document.getElementById("nav-open-count").textContent = open;
}

// ── SEARCH ──
function globalSearch() {
  searchQuery = document.getElementById("global-search").value.toLowerCase();
  renderAllTickets();
  if (searchQuery) switchView("all-tickets");
}

// ── KPIs ──
function renderKPIs() {
  const total    = tickets.length;
  const open     = tickets.filter(t => t.status === "open").length;
  const inprog   = tickets.filter(t => t.status === "in-progress").length;
  const resolved = tickets.filter(t => t.status === "resolved" || t.status === "closed").length;
  const critical = tickets.filter(t => t.priority === "critical").length;

  document.getElementById("kpi-total").textContent    = total;
  document.getElementById("kpi-open").textContent     = open;
  document.getElementById("kpi-inprog").textContent   = inprog;
  document.getElementById("kpi-resolved").textContent = resolved;
  document.getElementById("kpi-critical").textContent = critical;

  const resRate = total ? Math.round((resolved / total) * 100) : 0;
  document.getElementById("kpi-avg-res").textContent = resRate + "%";
}

// ── CATEGORY BAR CHART ──
function renderCategoryChart() {
  const cats = {};
  tickets.forEach(t => { cats[t.category] = (cats[t.category] || 0) + 1; });
  const sorted = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  const max = sorted[0]?.[1] || 1;

  const container = document.getElementById("category-chart");
  container.innerHTML = sorted.map(([cat, count]) => `
    <div class="bar-row">
      <span class="bar-label">${cat}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${(count/max)*100}%"></div></div>
      <span class="bar-val">${count}</span>
    </div>`).join("");
}

// ── PRIORITY DONUT ──
function renderPriorityDonut() {
  const canvas = document.getElementById("priority-donut");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const counts = { critical: 0, high: 0, medium: 0, low: 0 };
  tickets.forEach(t => { if (counts[t.priority] !== undefined) counts[t.priority]++; });

  const colors = { critical: "#ef4444", high: "#f97316", medium: "#eab308", low: "#22c55e" };
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;

  const w = canvas.offsetWidth || 240;
  const h = canvas.height;
  canvas.width = w;
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2, cy = h / 2 - 5;
  const r = Math.min(cx, cy) - 10;
  const inner = r * 0.6;

  let start = -Math.PI / 2;
  Object.entries(counts).forEach(([key, val]) => {
    if (!val) return;
    const angle = (val / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, start + angle);
    ctx.closePath();
    ctx.fillStyle = colors[key];
    ctx.globalAlpha = 0.85;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 1, start, start + angle);
    ctx.strokeStyle = "#0a1525";
    ctx.lineWidth = 2;
    ctx.stroke();
    start += angle;
  });

  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = "#0a1525";
  ctx.fill();

  ctx.fillStyle = "#dce9f8";
  ctx.font = `bold ${Math.round(r * 0.38)}px 'JetBrains Mono', monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(total, cx, cy - 3);
  ctx.fillStyle = "#7898be";
  ctx.font = `${Math.round(r * 0.2)}px 'JetBrains Mono', monospace`;
  ctx.fillText("tickets", cx, cy + r * 0.28);

  const legend = document.getElementById("donut-legend");
  legend.innerHTML = Object.entries(counts)
    .filter(([, v]) => v > 0)
    .map(([key, val]) => `
      <span>
        <span class="leg-dot" style="background:${colors[key]}"></span>
        ${capitalize(key)} (${val})
      </span>`).join("");
}

// ── RECENT TICKETS ──
function renderRecentTickets() {
  const recent = [...tickets].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const container = document.getElementById("recent-tickets-list");
  if (!recent.length) { container.innerHTML = `<div class="empty-state">No tickets yet.</div>`; return; }
  container.innerHTML = recent.map(t => `
    <div class="ticket-row" onclick="openModal('${t.id}')">
      <span class="tr-id">${t.id}</span>
      <span class="tr-title">${t.title}</span>
      <span class="tr-cat">${t.category}</span>
      <span class="pill ${t.status}">${statusLabel(t.status)}</span>
      <span class="pill ${t.priority}">${capitalize(t.priority)}</span>
      <span class="tr-date">${t.date}</span>
    </div>`).join("");
}

// ── ALL TICKETS TABLE ──
function renderAllTickets() {
  const statusF   = document.getElementById("filter-status")?.value   || "all";
  const priorityF = document.getElementById("filter-priority")?.value || "all";
  const categoryF = document.getElementById("filter-category")?.value || "all";

  const filtered = tickets.filter(t => {
    const matchStatus   = statusF   === "all" || t.status   === statusF;
    const matchPriority = priorityF === "all" || t.priority === priorityF;
    const matchCategory = categoryF === "all" || t.category === categoryF;
    const matchSearch   = !searchQuery ||
      t.title.toLowerCase().includes(searchQuery) ||
      t.requester.toLowerCase().includes(searchQuery) ||
      t.id.toLowerCase().includes(searchQuery);
    return matchStatus && matchPriority && matchCategory && matchSearch;
  });

  const tbody = document.getElementById("tickets-tbody");
  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="9" class="empty-state">No tickets match your filters.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(t => `
    <tr>
      <td style="font-family:var(--mono); color:var(--text3)">${t.id}</td>
      <td>${t.title}</td>
      <td>${t.requester}</td>
      <td>${t.category}</td>
      <td><span class="pill ${t.priority}">${capitalize(t.priority)}</span></td>
      <td><span class="pill ${t.status}">${statusLabel(t.status)}</span></td>
      <td style="color:var(--text2)">${t.assigned || "—"}</td>
      <td style="font-family:var(--mono); color:var(--text3)">${t.date}</td>
      <td><button class="btn-view" onclick="openModal('${t.id}')">View</button></td>
    </tr>`).join("");
}

// ── REPORT ──
function renderReport() {
  const total    = tickets.length;
  const open     = tickets.filter(t => t.status === "open").length;
  const inprog   = tickets.filter(t => t.status === "in-progress").length;
  const resolved = tickets.filter(t => t.status === "resolved").length;
  const closed   = tickets.filter(t => t.status === "closed").length;
  const critical = tickets.filter(t => t.priority === "critical").length;
  const resRate  = total ? Math.round(((resolved + closed) / total) * 100) : 0;

  document.getElementById("report-summary").innerHTML = [
    ["Total Tickets", total],
    ["Open", open],
    ["In Progress", inprog],
    ["Resolved", resolved],
    ["Closed", closed],
    ["Critical Priority", critical],
    ["Resolution Rate", resRate + "%"],
  ].map(([label, val]) => `
    <div class="summary-row">
      <span class="sr-label">${label}</span>
      <span class="sr-val">${val}</span>
    </div>`).join("");

  // Resolution ring
  const canvas = document.getElementById("resolution-ring");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.offsetWidth || 240;
    const h = canvas.height;
    canvas.width = w;
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    const r = Math.min(cx, cy) - 12;
    const inner = r * 0.7;
    const angle = (resRate / 100) * Math.PI * 2;

    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#142440"; ctx.lineWidth = r - inner; ctx.stroke();

    ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + angle);
    ctx.strokeStyle = "#3b82f6"; ctx.lineWidth = r - inner;
    ctx.lineCap = "round"; ctx.stroke();

    document.getElementById("ring-pct").textContent = resRate + "%";
  }

  // Dept chart
  const depts = {};
  tickets.forEach(t => { depts[t.dept] = (depts[t.dept] || 0) + 1; });
  const dSorted = Object.entries(depts).sort((a, b) => b[1] - a[1]);
  const dMax = dSorted[0]?.[1] || 1;
  document.getElementById("dept-chart").innerHTML = dSorted.map(([dept, count]) => `
    <div class="bar-row">
      <span class="bar-label">${dept}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${(count/dMax)*100}%"></div></div>
      <span class="bar-val">${count}</span>
    </div>`).join("");

  // Recurring issues
  const cats = {};
  tickets.forEach(t => { cats[t.category] = (cats[t.category] || 0) + 1; });
  const cSorted = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  const cMax = cSorted[0]?.[1] || 1;
  document.getElementById("recurring-list").innerHTML = cSorted.map(([cat, count], i) => `
    <div class="recurring-item">
      <span class="ri-rank">${i + 1}</span>
      <span class="ri-cat">${cat}</span>
      <div class="ri-bar-track"><div class="ri-bar-fill" style="width:${(count/cMax)*100}%"></div></div>
      <span class="ri-count">${count} tickets</span>
    </div>`).join("");
}

// ── SUBMIT TICKET ──
function submitTicket() {
  const title     = document.getElementById("t-title").value.trim();
  const requester = document.getElementById("t-requester").value.trim();
  const category  = document.getElementById("t-category").value;
  const priority  = document.getElementById("t-priority").value;
  const desc      = document.getElementById("t-desc").value.trim();
  const dept      = document.getElementById("t-dept").value;
  const assigned  = document.getElementById("t-assigned").value.trim();
  const err       = document.getElementById("form-err");
  const success   = document.getElementById("form-success");

  if (!title || !requester || !category || !priority || !desc) {
    err.classList.remove("hidden");
    success.classList.add("hidden");
    return;
  }
  err.classList.add("hidden");

  const newId = "TKT-" + String(tickets.length + 1).padStart(3, "0");
  const today = new Date().toISOString().slice(0, 10);

  tickets.unshift({
    id: newId, title, requester, dept, category, priority,
    status: "open", assigned, desc, date: today
  });

  success.classList.remove("hidden");
  setTimeout(() => success.classList.add("hidden"), 3000);
  resetForm();
  renderAll();
}

function resetForm() {
  ["t-title","t-requester","t-dept","t-category","t-priority","t-assigned","t-desc"]
    .forEach(id => { const el = document.getElementById(id); if (el) el.value = ""; });
  document.getElementById("form-err").classList.add("hidden");
}

// ── MODAL ──
function openModal(id) {
  const t = tickets.find(x => x.id === id);
  if (!t) return;
  currentModalId = id;

  document.getElementById("modal-id").textContent    = t.id;
  document.getElementById("modal-title").textContent = t.title;
  document.getElementById("modal-desc").textContent  = t.desc;
  document.getElementById("modal-status-sel").value  = t.status;

  document.getElementById("modal-meta").innerHTML = `
    <span class="pill ${t.priority}">${capitalize(t.priority)}</span>
    <span class="pill ${t.status}">${statusLabel(t.status)}</span>
    <span style="font-size:0.78rem; color:var(--text2)">${t.requester}</span>
    <span style="font-size:0.78rem; color:var(--text2)">${t.dept || ""}</span>
    <span style="font-family:var(--mono); font-size:0.72rem; color:var(--text3)">${t.date}</span>`;

  document.getElementById("modal-overlay").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal-overlay").classList.add("hidden");
  currentModalId = null;
}

function updateTicketStatus() {
  if (!currentModalId) return;
  const newStatus = document.getElementById("modal-status-sel").value;
  const t = tickets.find(x => x.id === currentModalId);
  if (t) { t.status = newStatus; renderAll(); closeModal(); }
}

// ── EXPORT CSV ──
function exportTicketsCSV() {
  const headers = ["ID","Title","Requester","Department","Category","Priority","Status","Assigned","Description","Date"];
  const rows = tickets.map(t => [t.id, t.title, t.requester, t.dept, t.category, t.priority, t.status, t.assigned, t.desc.replace(/"/g,"'"), t.date]);
  const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `resolveiq-export-${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── HELPERS ──
function capitalize(str) { return str ? str.charAt(0).toUpperCase() + str.slice(1) : ""; }
function statusLabel(s) {
  return { open: "Open", "in-progress": "In Progress", resolved: "Resolved", closed: "Closed" }[s] || s;
}

window.addEventListener("resize", () => {
  renderPriorityDonut();
  renderReport();
});