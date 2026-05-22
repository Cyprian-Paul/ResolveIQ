// ═══════════════════════════════════════════════════
//  RESOLVEIQ — IT Support Tracker
// ═══════════════════════════════════════════════════

// ── SEED DATA ──
let tickets = [
  { id: "TKT-001", title: "Laptop won't connect to VPN",  requester: "James Omondi",  dept: "Finance",    category: "Network",               priority: "high",     status: "open",        assigned: "Alice N.",  dueDate: "2026-05-20", date: "2026-05-18", desc: "User reports VPN client throws error code 800 after the recent Windows update. Affects working from home." },
  { id: "TKT-002", title: "Outlook not syncing emails",    requester: "Sarah Kimani",  dept: "HR",         category: "Email",                 priority: "medium",   status: "in-progress", assigned: "Bob K.",    dueDate: "2026-05-23", date: "2026-05-18", desc: "Outlook desktop app stopped syncing after password reset. Mobile app works fine. All folders appear empty." },
  { id: "TKT-003", title: "Printer offline on 2nd floor",  requester: "David Mwangi",  dept: "Operations", category: "Hardware",              priority: "low",      status: "resolved",    assigned: "Alice N.",  dueDate: "2026-05-19", date: "2026-05-17", desc: "HP LaserJet 402 on the 2nd floor showing offline. Already tried restarting. Other printers are fine." },
  { id: "TKT-004", title: "Ransomware warning popup",      requester: "Grace Wanjiku", dept: "Executive",  category: "Security",              priority: "critical", status: "open",        assigned: "Bob K.",    dueDate: "2026-05-19", date: "2026-05-19", desc: "User received suspicious popup claiming files are encrypted. Machine has been isolated from the network." },
  { id: "TKT-005", title: "No access to shared drive",     requester: "Peter Otieno",  dept: "Sales",      category: "Access / Permissions",  priority: "high",     status: "in-progress", assigned: "Carol M.",  dueDate: "2026-05-18", date: "2026-05-16", desc: "New hire cannot access the shared Sales drive. Permissions not applied despite IT admin provisioning." },
  { id: "TKT-006", title: "Zoom crashes mid-meeting",      requester: "Linda Chebet",  dept: "Marketing",  category: "Software",              priority: "medium",   status: "open",        assigned: "Carol M.",  dueDate: "2026-05-21", date: "2026-05-15", desc: "Zoom version 5.17 crashes exactly 30 minutes into every meeting. Reinstalling did not help." },
  { id: "TKT-007", title: "Keyboard keys not responding",  requester: "Tom Njoroge",   dept: "IT",         category: "Hardware",              priority: "low",      status: "closed",      assigned: "Alice N.",  dueDate: "2026-05-16", date: "2026-05-14", desc: "Several keys stopped working after a coffee spill. Replacement keyboard has been issued." },
  { id: "TKT-008", title: "MFA code not arriving",         requester: "Amina Hassan",  dept: "Finance",    category: "Access / Permissions",  priority: "high",     status: "open",        assigned: "",          dueDate: "2026-05-20", date: "2026-05-19", desc: "User not receiving MFA SMS codes. Cannot log into accounting system. Phone number confirmed correct." },
  { id: "TKT-009", title: "Slow internet on floor 3",      requester: "Kevin Ngugi",   dept: "Operations", category: "Network",               priority: "medium",   status: "in-progress", assigned: "Bob K.",    dueDate: "2026-05-22", date: "2026-05-17", desc: "Multiple users on floor 3 reporting very slow speeds since Monday. Speed test shows 2Mbps vs 100Mbps." },
  { id: "TKT-010", title: "Software license expired",      requester: "Fatuma Abdi",   dept: "HR",         category: "Software",              priority: "medium",   status: "resolved",    assigned: "Carol M.",  dueDate: "2026-05-15", date: "2026-05-13", desc: "Adobe Acrobat Pro license expired. User cannot create or edit PDFs. Renewal requested from procurement." }
];

let ticketCounter  = 10;
let currentModalId = null;
let searchQuery    = "";

// ── TICKET ID HELPERS ──
function getNextTicketId() {
  return "TKT-" + String(ticketCounter + 1).padStart(3, "0");
}

function updateNextTicketIdPreview() {
  var el = document.getElementById("next-ticket-id");
  if (el) el.textContent = getNextTicketId();
}

// ── OVERDUE HELPER ──
function isOverdue(t) {
  if (!t.dueDate) return false;
  if (t.status === "resolved" || t.status === "closed") return false;
  var today = new Date().toISOString().slice(0, 10);
  return t.dueDate < today;
}

// ── AUTH ──
function doLogin() {
  var email = document.getElementById("login-email").value.trim();
  var pass  = document.getElementById("login-password").value.trim();
  var err   = document.getElementById("login-err");
  if (email === "admin@company.com" && pass === "admin123") {
    err.classList.add("hidden");
    document.getElementById("login-page").classList.remove("active");
    document.getElementById("app-page").classList.add("active");
    initApp();
  } else {
    err.classList.remove("hidden");
  }
}

document.addEventListener("keydown", function(e) {
  if (e.key === "Enter" && document.getElementById("login-page").classList.contains("active")) {
    doLogin();
  }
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
  var now = new Date();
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
  updateNextTicketIdPreview();
}

// ── NAV ──
function setupNav() {
  document.querySelectorAll(".nav-link").forEach(function(link) {
    link.addEventListener("click", function() {
      switchView(link.dataset.view);
    });
  });
}

function switchView(viewId) {
  document.querySelectorAll(".nav-link").forEach(function(l) { l.classList.remove("active"); });
  var activeLink = document.querySelector(".nav-link[data-view='" + viewId + "']");
  if (activeLink) activeLink.classList.add("active");

  document.querySelectorAll(".view").forEach(function(v) { v.classList.remove("active"); });
  var target = document.getElementById("view-" + viewId);
  if (target) target.classList.add("active");

  var titles = { "dashboard": "Dashboard", "new-ticket": "New Ticket", "all-tickets": "All Tickets", "report": "Report" };
  document.getElementById("view-title").textContent = titles[viewId] || viewId;

  if (viewId === "all-tickets") renderAllTickets();
  if (viewId === "report") renderReport();
  if (viewId === "new-ticket") updateNextTicketIdPreview();
}

function updateNavCount() {
  var open = tickets.filter(function(t) { return t.status === "open" || t.status === "in-progress"; }).length;
  document.getElementById("nav-open-count").textContent = open;
}

// ── GLOBAL SEARCH ──
function globalSearch() {
  searchQuery = document.getElementById("global-search").value.toLowerCase();
  renderAllTickets();
  if (searchQuery) switchView("all-tickets");
}

// ── KPIs ──
function renderKPIs() {
  var total    = tickets.length;
  var open     = tickets.filter(function(t) { return t.status === "open"; }).length;
  var inprog   = tickets.filter(function(t) { return t.status === "in-progress"; }).length;
  var resolved = tickets.filter(function(t) { return t.status === "resolved" || t.status === "closed"; }).length;
  var critical = tickets.filter(function(t) { return t.priority === "critical"; }).length;
  var overdue  = tickets.filter(function(t) { return isOverdue(t); }).length;
  var resRate  = total ? Math.round((resolved / total) * 100) : 0;

  document.getElementById("kpi-total").textContent    = total;
  document.getElementById("kpi-open").textContent     = open;
  document.getElementById("kpi-inprog").textContent   = inprog;
  document.getElementById("kpi-resolved").textContent = resolved;
  document.getElementById("kpi-critical").textContent = critical;
  document.getElementById("kpi-avg-res").textContent  = resRate + "%";

  var overdueEl = document.getElementById("kpi-overdue");
  if (overdueEl) overdueEl.textContent = overdue;
}

// ── CATEGORY BAR CHART ──
function renderCategoryChart() {
  var cats = {};
  tickets.forEach(function(t) { cats[t.category] = (cats[t.category] || 0) + 1; });
  var sorted = Object.entries(cats).sort(function(a, b) { return b[1] - a[1]; });
  var max = sorted[0] ? sorted[0][1] : 1;
  var container = document.getElementById("category-chart");
  container.innerHTML = sorted.map(function(entry) {
    return '<div class="bar-row">' +
      '<span class="bar-label">' + entry[0] + '</span>' +
      '<div class="bar-track"><div class="bar-fill" style="width:' + Math.round((entry[1] / max) * 100) + '%"></div></div>' +
      '<span class="bar-val">' + entry[1] + '</span>' +
      '</div>';
  }).join("");
}

// ── PRIORITY DONUT ──
function renderPriorityDonut() {
  var canvas = document.getElementById("priority-donut");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var counts = { critical: 0, high: 0, medium: 0, low: 0 };
  tickets.forEach(function(t) { if (counts[t.priority] !== undefined) counts[t.priority]++; });
  var colors = { critical: "#ef4444", high: "#f97316", medium: "#eab308", low: "#22c55e" };
  var total = Object.values(counts).reduce(function(a, b) { return a + b; }, 0) || 1;
  var w = canvas.offsetWidth || 240;
  var h = canvas.height;
  canvas.width = w;
  ctx.clearRect(0, 0, w, h);
  var cx = w / 2, cy = h / 2 - 5;
  var r = Math.min(cx, cy) - 10;
  var inner = r * 0.6;
  var start = -Math.PI / 2;

  Object.entries(counts).forEach(function(entry) {
    var key = entry[0]; var val = entry[1];
    if (!val) return;
    var angle = (val / total) * Math.PI * 2;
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
  ctx.font = "bold " + Math.round(r * 0.38) + "px JetBrains Mono, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(total, cx, cy - 3);
  ctx.fillStyle = "#7898be";
  ctx.font = Math.round(r * 0.2) + "px JetBrains Mono, monospace";
  ctx.fillText("tickets", cx, cy + r * 0.28);

  var legend = document.getElementById("donut-legend");
  legend.innerHTML = Object.entries(counts).filter(function(e) { return e[1] > 0; }).map(function(e) {
    return '<span><span class="leg-dot" style="background:' + colors[e[0]] + '"></span>' + capitalize(e[0]) + ' (' + e[1] + ')</span>';
  }).join("");
}

// ── RECENT TICKETS ──
function renderRecentTickets() {
  var recent = tickets.slice().sort(function(a, b) { return b.date.localeCompare(a.date); }).slice(0, 6);
  var container = document.getElementById("recent-tickets-list");
  if (!recent.length) {
    container.innerHTML = '<div class="empty-state">No tickets yet.</div>';
    return;
  }
  container.innerHTML = recent.map(function(t) {
    return '<div class="ticket-row" onclick="openModal(\'' + t.id + '\')">' +
      '<span class="tr-id">' + t.id + '</span>' +
      '<span class="tr-title">' + t.title + '</span>' +
      '<span class="tr-cat">' + t.category + '</span>' +
      '<span class="pill ' + t.status + '">' + statusLabel(t.status) + '</span>' +
      '<span class="pill ' + t.priority + '">' + capitalize(t.priority) + '</span>' +
      '<span class="tr-date">' + t.date + '</span>' +
      '</div>';
  }).join("");
}

// ── ALL TICKETS TABLE ──
function renderAllTickets() {
  var statusF   = (document.getElementById("filter-status")   || {value: "all"}).value;
  var priorityF = (document.getElementById("filter-priority") || {value: "all"}).value;
  var categoryF = (document.getElementById("filter-category") || {value: "all"}).value;

  var filtered = tickets.filter(function(t) {
    var matchStatus   = statusF   === "all" || t.status   === statusF;
    var matchPriority = priorityF === "all" || t.priority === priorityF;
    var matchCategory = categoryF === "all" || t.category === categoryF;
    var matchSearch   = !searchQuery ||
      t.title.toLowerCase().indexOf(searchQuery) > -1 ||
      t.requester.toLowerCase().indexOf(searchQuery) > -1 ||
      t.id.toLowerCase().indexOf(searchQuery) > -1;
    return matchStatus && matchPriority && matchCategory && matchSearch;
  });

  var tbody = document.getElementById("tickets-tbody");
  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="9" class="empty-state">No tickets match your filters.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(function(t) {
    var dueDateHtml = "";
    if (!t.dueDate) {
      dueDateHtml = '<span style="color:var(--text3);font-family:var(--mono);font-size:0.72rem">-</span>';
    } else if (isOverdue(t)) {
      dueDateHtml = '<span class="overdue-flag">' + t.dueDate + '</span>';
    } else {
      dueDateHtml = '<span style="font-family:var(--mono);font-size:0.72rem;color:var(--text2)">' + t.dueDate + '</span>';
    }

    return '<tr>' +
      '<td style="font-family:var(--mono);color:var(--text3)">' + t.id + '</td>' +
      '<td>' + t.title + '</td>' +
      '<td>' + t.requester + '</td>' +
      '<td>' + t.category + '</td>' +
      '<td><span class="pill ' + t.priority + '">' + capitalize(t.priority) + '</span></td>' +
      '<td><span class="pill ' + t.status + '">' + statusLabel(t.status) + '</span></td>' +
      '<td style="color:var(--text2)">' + (t.assigned || "-") + '</td>' +
      '<td style="font-family:var(--mono);color:var(--text3)">' + t.date + '</td>' +
      '<td>' + dueDateHtml + '</td>' +
      '<td><button class="btn-view" onclick="openModal(\'' + t.id + '\')">View</button></td>' +
      '</tr>';
  }).join("");
}

// ── REPORT ──
function renderReport() {
  var total    = tickets.length;
  var open     = tickets.filter(function(t) { return t.status === "open"; }).length;
  var inprog   = tickets.filter(function(t) { return t.status === "in-progress"; }).length;
  var resolved = tickets.filter(function(t) { return t.status === "resolved"; }).length;
  var closed   = tickets.filter(function(t) { return t.status === "closed"; }).length;
  var critical = tickets.filter(function(t) { return t.priority === "critical"; }).length;
  var overdue  = tickets.filter(function(t) { return isOverdue(t); }).length;
  var resRate  = total ? Math.round(((resolved + closed) / total) * 100) : 0;

  document.getElementById("report-summary").innerHTML = [
    ["Total Tickets", total], ["Open", open], ["In Progress", inprog],
    ["Resolved", resolved],   ["Closed", closed], ["Critical Priority", critical],
    ["Overdue", overdue],     ["Resolution Rate", resRate + "%"]
  ].map(function(row) {
    return '<div class="summary-row"><span class="sr-label">' + row[0] + '</span><span class="sr-val">' + row[1] + '</span></div>';
  }).join("");

  // Resolution ring
  var canvas = document.getElementById("resolution-ring");
  if (canvas) {
    var ctx = canvas.getContext("2d");
    var w = canvas.offsetWidth || 240;
    var h = canvas.height;
    canvas.width = w;
    ctx.clearRect(0, 0, w, h);
    var cx = w / 2, cy = h / 2;
    var r = Math.min(cx, cy) - 12;
    var thickness = r - r * 0.7;
    var angle = (resRate / 100) * Math.PI * 2;

    ctx.beginPath();
    ctx.arc(cx, cy, r - thickness / 2, 0, Math.PI * 2);
    ctx.strokeStyle = "#142440";
    ctx.lineWidth = thickness;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r - thickness / 2, -Math.PI / 2, -Math.PI / 2 + angle);
    ctx.strokeStyle = "#3b82f6";
    ctx.lineWidth = thickness;
    ctx.lineCap = "round";
    ctx.stroke();

    document.getElementById("ring-pct").textContent = resRate + "%";
  }

  // Dept chart
  var depts = {};
  tickets.forEach(function(t) { depts[t.dept] = (depts[t.dept] || 0) + 1; });
  var dSorted = Object.entries(depts).sort(function(a, b) { return b[1] - a[1]; });
  var dMax = dSorted[0] ? dSorted[0][1] : 1;
  document.getElementById("dept-chart").innerHTML = dSorted.map(function(e) {
    return '<div class="bar-row">' +
      '<span class="bar-label">' + e[0] + '</span>' +
      '<div class="bar-track"><div class="bar-fill" style="width:' + Math.round((e[1] / dMax) * 100) + '%"></div></div>' +
      '<span class="bar-val">' + e[1] + '</span>' +
      '</div>';
  }).join("");

  // Recurring issues
  var cats = {};
  tickets.forEach(function(t) { cats[t.category] = (cats[t.category] || 0) + 1; });
  var cSorted = Object.entries(cats).sort(function(a, b) { return b[1] - a[1]; });
  var cMax = cSorted[0] ? cSorted[0][1] : 1;
  document.getElementById("recurring-list").innerHTML = cSorted.map(function(e, i) {
    return '<div class="recurring-item">' +
      '<span class="ri-rank">' + (i + 1) + '</span>' +
      '<span class="ri-cat">' + e[0] + '</span>' +
      '<div class="ri-bar-track"><div class="ri-bar-fill" style="width:' + Math.round((e[1] / cMax) * 100) + '%"></div></div>' +
      '<span class="ri-count">' + e[1] + ' tickets</span>' +
      '</div>';
  }).join("");
}

// ── SUBMIT TICKET ──
function submitTicket() {
  var title     = document.getElementById("t-title").value.trim();
  var requester = document.getElementById("t-requester").value.trim();
  var category  = document.getElementById("t-category").value;
  var priority  = document.getElementById("t-priority").value;
  var desc      = document.getElementById("t-desc").value.trim();
  var dept      = document.getElementById("t-dept").value;
  var assigned  = document.getElementById("t-assigned").value.trim();
  var dueDate   = document.getElementById("t-due").value;
  var err       = document.getElementById("form-err");
  var success   = document.getElementById("form-success");

  if (!title || !requester || !category || !priority || !desc) {
    err.classList.remove("hidden");
    success.classList.add("hidden");
    return;
  }
  err.classList.add("hidden");

  ticketCounter++;
  var newId = "TKT-" + String(ticketCounter).padStart(3, "0");
  var today = new Date().toISOString().slice(0, 10);

  tickets.unshift({
    id: newId, title: title, requester: requester, dept: dept,
    category: category, priority: priority, status: "open",
    assigned: assigned, desc: desc, date: today, dueDate: dueDate
  });

  success.textContent = "Ticket " + newId + " submitted successfully.";
  success.classList.remove("hidden");
  setTimeout(function() { success.classList.add("hidden"); }, 4000);

  simulateEmailNotification(newId, title, requester, priority);
  resetForm();
  renderAll();
}

// ── EMAIL NOTIFICATION SIMULATION ──
function simulateEmailNotification(id, title, requester, priority) {
  var toast    = document.getElementById("email-toast");
  var toastMsg = document.getElementById("toast-msg");
  if (!toast || !toastMsg) return;

  var recipients = {
    critical: "it-team@company.com + management@company.com",
    high:     "it-team@company.com",
    medium:   "it-support@company.com",
    low:      "it-support@company.com"
  };

  var to = recipients[priority] || "it-support@company.com";
  toastMsg.textContent = "[" + id + "] " + title + " - sent to " + to + " on behalf of " + requester + ".";
  toast.classList.remove("hidden");
  setTimeout(function() { toast.classList.add("hidden"); }, 6000);
}

// ── RESET FORM ──
function resetForm() {
  var fields = ["t-title", "t-requester", "t-dept", "t-category", "t-priority", "t-assigned", "t-desc", "t-due"];
  fields.forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.value = "";
  });
  document.getElementById("form-err").classList.add("hidden");
  updateNextTicketIdPreview();
}

// ── MODAL ──
function openModal(id) {
  var t = null;
  for (var i = 0; i < tickets.length; i++) {
    if (tickets[i].id === id) { t = tickets[i]; break; }
  }
  if (!t) return;
  currentModalId = id;

  document.getElementById("modal-id").textContent    = t.id;
  document.getElementById("modal-title").textContent = t.title;
  document.getElementById("modal-desc").textContent  = t.desc;
  document.getElementById("modal-status-sel").value  = t.status;

  var overdueHtml = "";
  if (isOverdue(t)) {
    overdueHtml = '<span class="overdue-flag">' + t.dueDate + ' OVERDUE</span>';
  } else if (t.dueDate) {
    overdueHtml = '<span style="font-family:var(--mono);font-size:0.72rem;color:var(--text2)">Due: ' + t.dueDate + '</span>';
  }

  document.getElementById("modal-meta").innerHTML =
    '<span class="pill ' + t.priority + '">' + capitalize(t.priority) + '</span>' +
    '<span class="pill ' + t.status + '">' + statusLabel(t.status) + '</span>' +
    '<span style="font-size:0.78rem;color:var(--text2)">' + t.requester + '</span>' +
    '<span style="font-size:0.78rem;color:var(--text2)">' + (t.dept || "") + '</span>' +
    '<span style="font-family:var(--mono);font-size:0.72rem;color:var(--text3)">' + t.date + '</span>' +
    overdueHtml;

  document.getElementById("modal-overlay").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal-overlay").classList.add("hidden");
  currentModalId = null;
}

function updateTicketStatus() {
  if (!currentModalId) return;
  var newStatus = document.getElementById("modal-status-sel").value;
  for (var i = 0; i < tickets.length; i++) {
    if (tickets[i].id === currentModalId) {
      tickets[i].status = newStatus;
      break;
    }
  }
  renderAll();
  closeModal();
}

// ── EXPORT CSV ──
function exportTicketsCSV() {
  var headers = ["ID", "Title", "Requester", "Department", "Category", "Priority", "Status", "Assigned", "Description", "Date", "Due Date", "Overdue"];
  var rows = tickets.map(function(t) {
    return [
      t.id, t.title, t.requester, t.dept, t.category, t.priority,
      t.status, t.assigned, t.desc.replace(/"/g, "'"), t.date,
      t.dueDate || "", isOverdue(t) ? "YES" : "NO"
    ];
  });
  var csv = [headers].concat(rows).map(function(r) {
    return r.map(function(v) { return '"' + v + '"'; }).join(",");
  }).join("\n");

  var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  var url  = URL.createObjectURL(blob);
  var a    = document.createElement("a");
  a.href     = url;
  a.download = "resolveiq-export-" + new Date().toISOString().slice(0, 10) + ".csv";
  a.click();
  URL.revokeObjectURL(url);
}

// ── HELPERS ──
function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
}

function statusLabel(s) {
  var labels = { "open": "Open", "in-progress": "In Progress", "resolved": "Resolved", "closed": "Closed" };
  return labels[s] || s;
}

window.addEventListener("resize", function() {
  renderPriorityDonut();
  renderReport();
});
