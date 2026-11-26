/* Hearthside Budget — main.js
   Hash router plus all page interactions, wired by delegation on #app so every
   view's buttons, form and filters work the moment the view renders. */
"use strict";

var ROUTES = {
  "": viewDashboard,
  "transactions": viewTransactions,
  "budgets": viewBudgets,
  "goals": viewGoals,
  "bills": viewBills,
  "insights": viewInsights,
  "about": viewAbout
};
var NAV = {
  "": "dashboard",
  "transactions": "transactions",
  "budgets": "budgets",
  "goals": "goals",
  "bills": "bills",
  "insights": "insights",
  "about": "about"
};

function currentRoute() {
  var h = window.location.hash || "#/";
  return h.replace(/^#\/?/, "").split("/")[0];
}

function render() {
  var route = currentRoute();
  var fn = ROUTES[route] || viewDashboard;
  var app = document.getElementById("app");
  app.innerHTML = fn();
  var links = document.querySelectorAll(".mainnav a");
  for (var i = 0; i < links.length; i++) {
    var key = links[i].getAttribute("data-nav");
    if (NAV[route] === key) links[i].classList.add("active");
    else links[i].classList.remove("active");
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function refreshTxTable() {
  var list = filteredTx();
  var body = document.getElementById("tx-body");
  if (!body) return;
  body.innerHTML = txRowsHTML(list);
  var shown = 0;
  for (var i = 0; i < list.length; i++) shown += list[i].amount;
  var count = document.getElementById("tx-count");
  if (count) count.innerHTML = 'Đang hiện <strong>' + list.length + '</strong> / ' + TRANSACTIONS.length +
    ' giao dịch &middot; Tổng đang hiện: <strong>' + fmt(shown) + '</strong>';
}

function askAmount(message, fallback) {
  var raw = window.prompt(message, fallback || "");
  if (raw === null) return null;
  var cleaned = String(raw).replace(/[.,\sđ]/g, "");
  var n = Math.round(Number(cleaned));
  if (!isFinite(n) || n <= 0) {
    window.alert("Vui lòng nhập một số tiền lớn hơn 0, ví dụ 500000.");
    return null;
  }
  return n;
}

document.addEventListener("DOMContentLoaded", function () {
  var app = document.getElementById("app");

  /* Clicks: budget adjust, goal contribute, bill paid-toggle. */
  app.addEventListener("click", function (ev) {
    var el = ev.target.closest("[data-action]");
    if (!el) return;
    var action = el.getAttribute("data-action");
    if (action === "adjust-budget") {
      var cat = catById(el.getAttribute("data-cat"));
      if (!cat) return;
      var n = askAmount("Ngân sách mới cho " + cat.name + " (đồng, hiện tại " + fmt(cat.budget) + "):", String(cat.budget));
      if (n !== null) { cat.budget = n; render(); }
    } else if (action === "contribute") {
      var goal = null;
      for (var i = 0; i < GOALS.length; i++) if (GOALS[i].id === el.getAttribute("data-goal")) goal = GOALS[i];
      if (!goal) return;
      var amount = askAmount("Góp thêm bao nhiêu vào " + goal.name + "? (đồng)", "1000000");
      if (amount !== null) {
        goal.saved += amount;
        render();
        window.alert("Đã góp thêm " + fmt(amount) + " vào " + goal.name + ". Tổng đã góp: " + fmt(goal.saved) + ".");
      }
    } else if (action === "toggle-bill") {
      var idx = parseInt(el.getAttribute("data-idx"), 10);
      if (BILLS[idx]) { BILLS[idx].paid = true; render(); }
    }
  });

  /* Transactions: live search + category filter + sort, without losing focus. */
  app.addEventListener("input", function (ev) {
    if (ev.target.id === "tx-search") { TX_FILTER.q = ev.target.value; refreshTxTable(); }
  });
  app.addEventListener("change", function (ev) {
    if (ev.target.id === "tx-cat") { TX_FILTER.cat = ev.target.value; refreshTxTable(); }
    else if (ev.target.id === "tx-sort") { TX_FILTER.sort = ev.target.value; refreshTxTable(); }
  });

  /* Transactions: add form really adds a row and updates every total. */
  app.addEventListener("submit", function (ev) {
    if (ev.target.id !== "tx-form") return;
    ev.preventDefault();
    var date = document.getElementById("tx-date").value || "2026-11-26";
    var amount = Math.round(Number(document.getElementById("tx-amount").value));
    var desc = document.getElementById("tx-desc").value.trim();
    var cat = document.getElementById("tx-newcat").value;
    if (!desc || !isFinite(amount) || amount <= 0) {
      window.alert("Vui lòng nhập đủ nội dung và số tiền lớn hơn 0.");
      return;
    }
    TRANSACTIONS.push({ date: date, desc: desc, cat: cat, amount: amount });
    TX_FILTER.q = ""; TX_FILTER.cat = "all"; TX_FILTER.sort = "date-desc";
    render();
    var note = document.getElementById("tx-added");
    if (note) note.textContent = "Đã thêm: " + desc + " — " + fmt(amount) + " (" + catName(cat) + ", " + fmtDate(date) + "). Tổng chi tháng 11 nay là " + fmt(totalSpent()) + ".";
  });

  window.addEventListener("hashchange", render);
  render();
});
