/* Hearthside Budget — views.js
   One render function per view. Every figure comes from data.js helpers, so a
   transaction added on the Giao dịch page changes the Dashboard totals too. */
"use strict";

var TX_FILTER = { q: "", cat: "all", sort: "date-desc" };

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function catName(id) { var c = catById(id); return c ? c.name : id; }
function catColor(id) { var c = catById(id); return c ? c.color : "#999"; }

function progressClass(p) { return p >= 100 ? "over" : (p >= 80 ? "warn" : ""); }
function progressBar(p) {
  return '<div class="progress ' + progressClass(p) + '" role="img" aria-label="Đã dùng ' + p + ' phần trăm ngân sách"><span style="width:' + Math.min(p, 100) + '%"></span></div>';
}

/* ---------- Dashboard ---------- */
function viewDashboard() {
  var spent = totalSpent(), remain = remainingToSpend();
  var rows = [], i;
  for (i = 0; i < CATEGORIES.length; i++) {
    rows.push({ name: CATEGORIES[i].name, value: spentByCat(CATEGORIES[i].id), color: CATEGORIES[i].color });
  }
  rows.sort(function (a, b) { return b.value - a.value; });
  var legend = rows.map(function (r) {
    return '<li><span class="swatch" style="background:' + r.color + '"></span>' + esc(r.name) +
      '<span class="amt">' + fmt(r.value) + '</span></li>';
  }).join("");

  var top = TRANSACTIONS.slice().sort(function (a, b) { return b.amount - a.amount; }).slice(0, 5);
  var topRows = top.map(function (t) {
    return '<li><strong>' + fmt(t.amount) + '</strong> — ' + esc(t.desc) +
      ' <span class="muted">(' + fmtDate(t.date) + ' &middot; ' + esc(catName(t.cat)) + ')</span></li>';
  }).join("");

  var food = spentByCat("an-uong"), foodCat = catById("an-uong");
  var foodLeft = foodCat.budget - food;
  var foodDaily = Math.max(Math.floor(foodLeft / 4), 0);
  var house = spentByCat("nha-o"), houseCat = catById("nha-o");
  var unpaid = BILLS.filter(function (b) { return !b.paid; });

  return '<h1>Tổng quan tháng 11/2026</h1>' +
    '<p class="lede">Gia đình 4 người — bố Minh, mẹ Lan, An và Bảo. Số liệu tính đến ngày 26/11, còn 4 ngày nữa hết tháng.</p>' +
    '<div class="stat-grid">' +
    '<div class="stat-card"><div class="label">Thu nhập tháng</div><div class="value">' + fmt(INCOME.total) + '</div><p class="note">Lương bố 30tr + mẹ 18tr + dạy kèm 4tr</p></div>' +
    '<div class="stat-card accent"><div class="label">Đã chi đến 26/11</div><div class="value">' + fmt(spent) + '</div><p class="note">' + TRANSACTIONS.length + ' giao dịch &middot; ' + pct(spent, totalBudget()) + '% ngân sách chi tiêu</p></div>' +
    '<div class="stat-card green"><div class="label">Đã chuyển tiết kiệm</div><div class="value">' + fmt(INCOME.savingsPlanned) + '</div><p class="note">Chuyển ngay ngày lĩnh lương 01/11</p></div>' +
    '<div class="stat-card"><div class="label">Còn lại để chi</div><div class="value">' + fmt(remain) + '</div><p class="note">Ngân sách chi tiêu còn ' + fmt(totalBudget() - spent) + '</p></div>' +
    '</div>' +
    '<div class="columns"><section class="panel"><h2>Chi theo danh mục</h2>' +
    donutSVG(rows) +
    '<ul class="legend">' + legend + '</ul></section>' +
    '<section class="panel"><h2>Khoản chi lớn nhất tháng</h2><ul class="checklist">' + topRows + '</ul>' +
    '<p class="small"><a href="#/transactions">Xem tất cả ' + TRANSACTIONS.length + ' giao dịch &rarr;</a></p></section></div>' +
    '<section class="panel"><h2>Cần chú ý trước khi hết tháng</h2>' +
    '<div class="alert hot"><strong>Nhà ở đã dùng ' + pct(house, houseCat.budget) + '% ngân sách (' + fmt(house) + ' / ' + fmt(houseCat.budget) + ').</strong> Tiền thuê 6,5 triệu đã đóng đầu tháng nên gần chạm trần — không phát sinh sửa chữa nào thêm trong tháng này.</div>' +
    '<div class="alert"><strong>Ăn uống còn ' + fmt(foodLeft) + ' cho 4 ngày cuối tháng</strong> — tức khoảng ' + fmt(foodDaily) + '/ngày. Nếu giữ nhịp đi chợ như tuần rồi thì vừa đủ, không cần cắt giảm.</div>' +
    '<div class="alert ok"><strong>' + unpaid.length + ' hóa đơn chưa đóng, tổng ' + fmt(unpaidBillsTotal()) + '.</strong> Cước điện thoại hạn 27/11 và bảo hiểm nhân thọ hạn 28/11 — <a href="#/bills">xem lịch hóa đơn</a>.</div>' +
    '</section>';
}

/* ---------- Transactions ---------- */
function filteredTx() {
  var list = TRANSACTIONS.slice();
  var q = TX_FILTER.q.trim().toLowerCase();
  if (q) list = list.filter(function (t) { return t.desc.toLowerCase().indexOf(q) !== -1 || catName(t.cat).toLowerCase().indexOf(q) !== -1; });
  if (TX_FILTER.cat !== "all") list = list.filter(function (t) { return t.cat === TX_FILTER.cat; });
  if (TX_FILTER.sort === "amount-desc") list.sort(function (a, b) { return b.amount - a.amount; });
  else if (TX_FILTER.sort === "amount-asc") list.sort(function (a, b) { return a.amount - b.amount; });
  else if (TX_FILTER.sort === "date-asc") list.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  else list.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  return list;
}
function txRowsHTML(list) {
  if (!list.length) return '<tr><td colspan="5">Không có giao dịch nào khớp. Thử từ khóa hoặc danh mục khác.</td></tr>';
  return list.map(function (t) {
    return '<tr><td>' + fmtDate(t.date) + '</td><td>' + esc(t.desc) + '</td>' +
      '<td><span class="cat-tag">' + esc(catName(t.cat)) + '</span></td>' +
      '<td class="num">' + fmt(t.amount) + '</td></tr>';
  }).join("");
}
function viewTransactions() {
  var opts = CATEGORIES.map(function (c) {
    return '<option value="' + c.id + '"' + (TX_FILTER.cat === c.id ? " selected" : "") + '>' + esc(c.name) + '</option>';
  }).join("");
  var list = filteredTx();
  var shown = 0;
  for (var i = 0; i < list.length; i++) shown += list[i].amount;
  return '<h1>Giao dịch tháng 11</h1>' +
    '<p class="lede">Mọi khoản tiền ra của gia đình, ghi ngay trong ngày phát sinh. Thêm giao dịch mới ở cuối trang — bảng và tổng tiền cập nhật ngay.</p>' +
    '<div class="toolbar">' +
    '<div class="field grow"><label for="tx-search">Tìm theo từ khóa</label><input id="tx-search" type="search" placeholder="Ví dụ: siêu thị, học phí, xăng…" value="' + esc(TX_FILTER.q) + '"></div>' +
    '<div class="field"><label for="tx-cat">Danh mục</label><select id="tx-cat"><option value="all">Tất cả danh mục</option>' + opts + '</select></div>' +
    '<div class="field"><label for="tx-sort">Sắp xếp</label><select id="tx-sort">' +
    '<option value="date-desc"' + (TX_FILTER.sort === "date-desc" ? " selected" : "") + '>Mới nhất trước</option>' +
    '<option value="date-asc"' + (TX_FILTER.sort === "date-asc" ? " selected" : "") + '>Cũ nhất trước</option>' +
    '<option value="amount-desc"' + (TX_FILTER.sort === "amount-desc" ? " selected" : "") + '>Số tiền lớn trước</option>' +
    '<option value="amount-asc"' + (TX_FILTER.sort === "amount-asc" ? " selected" : "") + '>Số tiền nhỏ trước</option>' +
    '</select></div></div>' +
    '<p class="small" id="tx-count">Đang hiện <strong>' + list.length + '</strong> / ' + TRANSACTIONS.length + ' giao dịch &middot; Tổng đang hiện: <strong>' + fmt(shown) + '</strong></p>' +
    '<div class="panel table-wrap"><table><thead><tr><th>Ngày</th><th>Nội dung</th><th>Danh mục</th><th class="num">Số tiền</th></tr></thead>' +
    '<tbody id="tx-body">' + txRowsHTML(list) + '</tbody>' +
    '<tfoot><tr class="total-row"><td colspan="3">Tổng tháng 11 (tính đến 26/11)</td><td class="num">' + fmt(totalSpent()) + '</td></tr></tfoot></table></div>' +
    '<section class="panel"><h2>Thêm giao dịch mới</h2>' +
    '<form id="tx-form"><div class="form-grid">' +
    '<div><label for="tx-date">Ngày</label><input id="tx-date" type="date" value="2026-11-26" min="2026-11-01" max="2026-11-30" required></div>' +
    '<div><label for="tx-amount">Số tiền (đồng)</label><input id="tx-amount" type="number" min="1000" step="1000" placeholder="Ví dụ: 250000" required></div>' +
    '<div class="wide"><label for="tx-desc">Nội dung</label><input id="tx-desc" type="text" maxlength="80" placeholder="Ví dụ: Mua sữa và bánh mì cho bữa sáng" required></div>' +
    '<div><label for="tx-newcat">Danh mục</label><select id="tx-newcat">' + CATEGORIES.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join("") + '</select></div>' +
    '<div><label>&nbsp;</label><button type="submit">Thêm giao dịch</button></div>' +
    '</div><p class="small muted" id="tx-added"></p></form></section>';
}

/* ---------- Budgets ---------- */
function viewBudgets() {
  var rows = CATEGORIES.map(function (c) {
    var spent = spentByCat(c.id), p = pct(spent, c.budget), left = c.budget - spent;
    var state = left < 0
      ? '<span class="over-text">Vượt ' + fmt(-left) + '</span>'
      : '<span class="ok-text">Còn ' + fmt(left) + '</span>';
    return '<div class="budget-row"><div class="budget-top"><h3>' + esc(c.name) + ' <span class="muted small">— ' + esc(c.note) + '</span></h3>' +
      '<span><strong>' + fmt(spent) + '</strong> / ' + fmt(c.budget) + ' &middot; ' + state + '</span></div>' +
      '<div class="bar-row"><span class="cat-name">' + p + '% đã dùng</span>' + progressBar(p) +
      '<span class="pct">' + p + '%</span></div>' +
      '<button class="secondary small" data-action="adjust-budget" data-cat="' + c.id + '">Điều chỉnh ngân sách ' + esc(c.name) + '</button></div>';
  }).join("");
  return '<h1>Ngân sách tháng 11</h1>' +
    '<p class="lede">Tổng ngân sách chi tiêu ' + fmt(totalBudget()) + ' — bằng thu nhập ' + fmt(INCOME.total) + ' trừ ' + fmt(INCOME.savingsPlanned) + ' tiết kiệm. Nhấn “Điều chỉnh ngân sách” để đổi hạn mức của một danh mục; tổng và phần trăm cập nhật ngay.</p>' +
    '<div class="panel">' + rows + '</div>' +
    '<div class="alert">Danh mục chạm 80% trở lên sẽ chuyển màu vàng, vượt 100% chuyển màu đỏ. Tháng này <strong>Nhà ở (' + pct(spentByCat("nha-o"), catById("nha-o").budget) + '%)</strong> là danh mục căng nhất, nhưng đó là tiền thuê đã đóng một lần đầu tháng.</div>';
}

/* ---------- Goals ---------- */
function viewGoals() {
  var cards = GOALS.map(function (g) {
    var p = pct(g.saved, g.target);
    return '<section class="panel"><div class="goal-head"><h2>' + esc(g.name) + '</h2><span class="muted small">Đích: ' + esc(g.deadline) + '</span></div>' +
      '<p>' + esc(g.note) + '</p>' +
      '<p class="goal-amounts"><span class="big-number">' + fmt(g.saved) + '</span> <span class="muted">/ ' + fmt(g.target) + ' &middot; còn thiếu ' + fmt(g.target - g.saved) + '</span></p>' +
      '<div class="bar-row"><span class="cat-name">' + p + '% hoàn thành</span>' + progressBar(p) + '<span class="pct">' + p + '%</span></div>' +
      '<p><button data-action="contribute" data-goal="' + g.id + '">Góp thêm vào ' + esc(g.name) + '</button></p></section>';
  }).join("");
  return '<h1>Mục tiêu tiết kiệm</h1>' +
    '<p class="lede">Tổng đã góp cho cả 3 mục tiêu: <strong>' + fmt(totalSaved()) + '</strong>. Mỗi tháng gia đình chuyển ' + fmt(INCOME.savingsPlanned) + ' vào quỹ chung rồi chia theo thứ tự ưu tiên: quỹ khẩn cấp trước, rồi du học, rồi sửa nhà. Riêng quỹ du học còn thiếu ' + fmt(GOALS[0].target - GOALS[0].saved) + ' cho 31 tháng tới tháng 6/2029 — khoảng ' + fmt(Math.ceil((GOALS[0].target - GOALS[0].saved) / 31 / 1000) * 1000) + '/tháng nếu góp đều.</p>' +
    cards +
    '<div class="alert ok">Quỹ khẩn cấp đã đạt ' + pct(GOALS[2].saved, GOALS[2].target) + '% — chỉ còn ' + fmt(GOALS[2].target - GOALS[2].saved) + ' nữa là đủ 6 tuần chi tiêu dự phòng. Khi quỹ này đủ, phần chuyển hàng tháng sẽ dồn sang quỹ du học.</div>';
}

/* ---------- Bills ---------- */
function monthCalendar() {
  var dueDays = {};
  BILLS.forEach(function (b) { dueDays[parseInt(b.due.slice(8, 10), 10)] = true; });
  var weeks = [[1, 2, 3, 4, 5, 6, 7], [8, 9, 10, 11, 12, 13, 14], [15, 16, 17, 18, 19, 20, 21], [22, 23, 24, 25, 26, 27, 28], [29, 30]];
  var head = "<tr><th>CN</th><th>T2</th><th>T3</th><th>T4</th><th>T5</th><th>T6</th><th>T7</th></tr>";
  var body = weeks.map(function (w) {
    return "<tr>" + w.map(function (d) {
      if (!d) return "<td></td>";
      var cls = (dueDays[d] ? "bill-day" : "") + (d === HOUSEHOLD.dayToday ? " today" : "");
      return '<td class="' + cls + '">' + d + '</td>';
    }).join("") + "</tr>";
  }).join("");
  return '<table class="cal">' + head + body + '</table>' +
    '<p class="small muted">Ô đỏ là ngày có hóa đơn đến hạn. Hôm nay là ngày 26/11 (ô viền cam).</p>';
}
function viewBills() {
  var rows = BILLS.slice().sort(function (a, b) { return a.due < b.due ? -1 : 1; }).map(function (b, i) {
    var idx = BILLS.indexOf(b);
    var pill = b.paid ? '<span class="pill paid">Đã đóng</span>' : (b.due <= "2026-11-26" ? '<span class="pill due">Quá hạn</span>' : '<span class="pill soon">Sắp tới</span>');
    var btn = b.paid ? "" : ' <button class="secondary small" data-action="toggle-bill" data-idx="' + idx + '">Đánh dấu đã đóng</button>';
    return '<tr><td>' + esc(b.name) + '</td><td>' + fmtDate(b.due) + '</td><td class="num">' + fmt(b.amount) + '</td><td>' + pill + btn + '</td></tr>';
  }).join("");
  var unpaid = BILLS.filter(function (b) { return !b.paid; });
  var dueThisMonth = unpaid.filter(function (b) { return b.due.slice(0, 7) === "2026-11"; });
  var dueThisMonthTotal = 0;
  dueThisMonth.forEach(function (b) { dueThisMonthTotal += b.amount; });
  return '<h1>Hóa đơn &amp; lịch tháng 11</h1>' +
    '<p class="lede">Còn <strong>' + unpaid.length + ' hóa đơn chưa đóng</strong>, tổng ' + fmt(unpaidBillsTotal()) + '. Trong đó hạn trong tháng 11 còn ' + fmt(dueThisMonthTotal) + ' (cước điện thoại 27/11 và bảo hiểm nhân thọ 28/11).</p>' +
    '<div class="columns"><section class="panel table-wrap"><table><thead><tr><th>Hóa đơn</th><th>Hạn</th><th class="num">Số tiền</th><th>Trạng thái</th></tr></thead><tbody>' + rows + '</tbody></table>' +
    '<p class="small muted">Nhấn “Đánh dấu đã đóng” khi đã thanh toán — hóa đơn chuyển sang trạng thái đã đóng và tổng chưa đóng giảm ngay.</p></section>' +
    '<section class="panel"><h2>Lịch tháng 11/2026</h2>' + monthCalendar() + '</section></div>';
}

/* ---------- Insights: 6 months ---------- */
function viewInsights() {
  var sum = 0, maxM = MONTHLY[0], i;
  for (i = 0; i < MONTHLY.length; i++) { sum += MONTHLY[i].spent; if (MONTHLY[i].spent > maxM.spent) maxM = MONTHLY[i].spent; }
  var avg = Math.round(sum / MONTHLY.length);
  var foodShare = pct(spentByCat("an-uong"), totalSpent());
  var rows = MONTHLY.map(function (m) {
    return '<li><strong>' + m.month + ' — ' + fmt(m.spent) + ':</strong> ' + esc(m.note) + '</li>';
  }).join("");
  return '<h1>Nhìn lại 6 tháng: 6–11/2026</h1>' +
    '<p class="lede">Chi tiêu trung bình <strong>' + fmt(avg) + '/tháng</strong>. Tháng cao nhất là <strong>' + maxM.month + ' (' + fmt(maxM.spent) + ')</strong> — ' + esc(maxM.note) + '.</p>' +
    '<section class="panel"><h2>Chi tiêu từng tháng</h2>' + barsSVG(MONTHLY) +
    '<p class="small muted">Cột cam là tháng cao nhất (T10), cột vàng là tháng 11 — con số dự kiến cả tháng. Các tháng còn lại màu xanh lá.</p>' +
    '<ul class="checklist">' + rows + '</ul></section>' +
    '<section class="panel"><h2>Ba điều rút ra</h2>' +
    '<p><strong>1. Học phí làm tháng 9 và tháng 10 đội lên.</strong> Hai tháng đóng học phí học kỳ 1 cao hơn trung bình ' + fmt(41800000 - avg) + ' và ' + fmt(43600000 - avg) + '. Từ năm sau, nhà mình sẽ trích trước 2 triệu/tháng vào quỹ học phí để không dồn một lúc.</p>' +
    '<p><strong>2. Ăn uống là khoản lớn nhất và ổn định nhất.</strong> Tháng 11 ăn uống chiếm ' + foodShare + '% tổng chi (' + fmt(spentByCat("an-uong")) + ' trên ' + fmt(totalSpent()) + '), đi chợ 4 lần/tuần đều tay, không có tuần nào vượt 1,9 triệu.</p>' +
    '<p><strong>3. Tiết kiệm chưa tháng nào trượt.</strong> 10 triệu/tháng đều đặn trong 6 tháng là ' + fmt(60000000) + ' — đúng bằng mục tiêu quỹ khẩn cấp. Giữ nhịp này thì tháng 6/2027 quỹ khẩn cấp đủ, và tiền sẽ dồn sang quỹ du học.</p></section>';
}

/* ---------- About / sources ---------- */
function viewAbout() {
  var srcRows = INCOME.sources.map(function (s) {
    return '<tr><td>' + esc(s.label) + '</td><td class="num">' + fmt(s.amount) + '</td></tr>';
  }).join("");
  return '<h1>Về số liệu &amp; phương pháp</h1>' +
    '<p class="lede">Hearthside Budget là trang minh họa: mọi con số thuộc về một gia đình giả định 4 người ở Hà Nội, dùng để cho thấy một trang ngân sách gia đình hoạt động ra sao.</p>' +
    '<section class="panel"><h2>Gia đình trong ví dụ</h2>' +
    '<p>' + esc(HOUSEHOLD.members) + ', sống tại ' + esc(HOUSEHOLD.place) + '. Bố làm kỹ sư xây dựng, mẹ làm kế toán và dạy kèm cuối tuần. Hai con đang học tiểu học.</p>' +
    '<h2>Thu nhập tháng 11/2026</h2><div class="table-wrap"><table><thead><tr><th>Nguồn thu</th><th class="num">Số tiền</th></tr></thead><tbody>' + srcRows +
    '</tbody><tfoot><tr class="total-row"><td>Tổng thu nhập</td><td class="num">' + fmt(INCOME.total) + '</td></tr></tfoot></table></div></section>' +
    '<section class="panel"><h2>Cách tính</h2>' +
    '<ul class="checklist">' +
    '<li><strong>Đã chi</strong> là tổng của ' + TRANSACTIONS.length + ' giao dịch đã ghi từ 01–26/11 — không nhập tay con số tổng, trang tự cộng từ bảng giao dịch.</li>' +
    '<li><strong>Ngân sách từng danh mục</strong> cộng lại đúng ' + fmt(totalBudget()) + ', bằng thu nhập trừ ' + fmt(INCOME.savingsPlanned) + ' tiết kiệm.</li>' +
    '<li><strong>Còn lại để chi</strong> = thu nhập − tiết kiệm − đã chi = ' + fmt(remainingToSpend()) + '.</li>' +
    '<li><strong>Chi 6 tháng</strong> là số liệu tháng đã qua (T6–T10) cộng với tháng 11 dự kiến cả tháng là ' + fmt(40900000) + '.</li>' +
    '<li>Dữ liệu bạn thêm (giao dịch mới, ngân sách đổi, tiền góp thêm, hóa đơn đã đóng) chỉ lưu trong phiên mở trang này và biến mất khi tải lại trang.</li>' +
    '</ul></section>' +
    '<section class="panel"><h2>Đây không phải lời khuyên tài chính</h2>' +
    '<p>Các mức ngân sách, mục tiêu và nhận xét trong trang chỉ phù hợp với gia đình ví dụ này. Mỗi gia đình có thu nhập, chi phí và ưu tiên khác nhau — hãy dùng cấu trúc của trang và điền số liệu của chính mình.</p>' +
    '<p><a href="#/">Về trang Tổng quan &rarr;</a></p></section>';
}
