/* Hearthside Budget — data.js
   All figures are an illustrative example for one Vietnamese household of four,
   in VND, for November 2026. Category spending is computed from the transactions
   below, so the dashboard, budgets and totals always agree with each other. */
"use strict";

/* The household: bố Minh (38, kỹ sư xây dựng), mẹ Lan (36, kế toán),
   An (10) and Bảo (7). They live in a rented flat in Cầu Giấy, Hà Nội. */
var HOUSEHOLD = {
  name: "Gia đình Hearthside",
  members: "Bố Minh, mẹ Lan, An (10 tuổi), Bảo (7 tuổi)",
  place: "Cầu Giấy, Hà Nội",
  month: "Tháng 11/2026",
  monthLabel: "11/2026",
  daysInMonth: 30,
  dayToday: 26
};

var INCOME = {
  total: 52000000,
  sources: [
    { label: "Lương bố Minh (kỹ sư xây dựng)", amount: 30000000 },
    { label: "Lương mẹ Lan (kế toán)", amount: 18000000 },
    { label: "Thu nhập thêm (dạy kèm cuối tuần của mẹ Lan)", amount: 4000000 }
  ],
  savingsPlanned: 10000000
};

/* Monthly budget per category. Budgets add to 42.000.000đ; with the planned
   10.000.000đ of saving that is exactly the 52.000.000đ income. */
var CATEGORIES = [
  { id: "an-uong",   name: "Ăn uống",        budget: 12000000, color: "#c2571b", note: "Đi chợ, siêu thị và ăn ngoài" },
  { id: "nha-o",     name: "Nhà ở",          budget: 8000000,  color: "#5c3d2e", note: "Thuê nhà và sửa chữa nhỏ" },
  { id: "di-lai",    name: "Đi lại",         budget: 4500000,  color: "#e9a23b", note: "Xăng xe, gửi xe, xe buýt" },
  { id: "hoc-hanh",  name: "Học hành",       budget: 6000000,  color: "#4e7a51", note: "Học phí, sách vở của An và Bảo" },
  { id: "giai-tri",  name: "Giải trí",       budget: 3000000,  color: "#7a5ea8", note: "Phim, xem phim, sinh nhật" },
  { id: "y-te",      name: "Y tế",           budget: 2000000,  color: "#3d7a8c", note: "Khám bệnh và thuốc men" },
  { id: "mua-sam",   name: "Mua sắm gia đình", budget: 3500000, color: "#a84e6e", note: "Quần áo, đồ dùng trong nhà" },
  { id: "tien-ich",  name: "Tiện ích",       budget: 3000000,  color: "#8a7a2e", note: "Điện, nước, internet" }
];

/* 28 real transactions, 01–26/11/2026. Category totals from these:
   Ăn uống 9.230.000 · Nhà ở 6.920.000 · Đi lại 1.920.000 · Học hành 4.340.000
   Giải trí 1.350.000 · Y tế 920.000 · Mua sắm 2.640.000 · Tiện ích 1.730.000
   = 29.050.000đ spent so far in November. */
var TRANSACTIONS = [
  { date: "2026-11-01", desc: "Tiền thuê nhà tháng 11", cat: "nha-o", amount: 6500000 },
  { date: "2026-11-02", desc: "Đi chợ đầu tháng ở chợ Nghĩa Tân", cat: "an-uong", amount: 1850000 },
  { date: "2026-11-03", desc: "Xăng xe máy cho 2 xe", cat: "di-lai", amount: 380000 },
  { date: "2026-11-04", desc: "Tiền điện tháng 10", cat: "tien-ich", amount: 1120000 },
  { date: "2026-11-04", desc: "Tiền nước tháng 10", cat: "tien-ich", amount: 280000 },
  { date: "2026-11-05", desc: "Học phí tiếng Anh của An", cat: "hoc-hanh", amount: 2200000 },
  { date: "2026-11-05", desc: "Siêu thị WinMart tuần 1", cat: "an-uong", amount: 1240000 },
  { date: "2026-11-05", desc: "Internet và truyền hình tháng 11", cat: "tien-ich", amount: 330000 },
  { date: "2026-11-06", desc: "Quần áo mùa đông cho An và Bảo", cat: "mua-sam", amount: 1450000 },
  { date: "2026-11-07", desc: "Vé xe buýt tháng và một chuyến taxi", cat: "di-lai", amount: 520000 },
  { date: "2026-11-08", desc: "Đi chợ, thịt cá và rau cuối tuần", cat: "an-uong", amount: 980000 },
  { date: "2026-11-08", desc: "Vé xem phim cả gia đình", cat: "giai-tri", amount: 480000 },
  { date: "2026-11-09", desc: "Học phí piano của Bảo", cat: "hoc-hanh", amount: 1500000 },
  { date: "2026-11-10", desc: "Sửa vòi nước phòng tắm", cat: "nha-o", amount: 420000 },
  { date: "2026-11-11", desc: "Xăng xe máy và gửi xe tháng", cat: "di-lai", amount: 450000 },
  { date: "2026-11-12", desc: "Siêu thị WinMart tuần 2", cat: "an-uong", amount: 1320000 },
  { date: "2026-11-13", desc: "Khám răng cho Bảo", cat: "y-te", amount: 680000 },
  { date: "2026-11-14", desc: "Sách vở và dụng cụ học tập", cat: "hoc-hanh", amount: 640000 },
  { date: "2026-11-15", desc: "Ăn ngoài cuối tuần, quán cơm gà", cat: "an-uong", amount: 640000 },
  { date: "2026-11-16", desc: "Netflix và Spotify tháng 11", cat: "giai-tri", amount: 320000 },
  { date: "2026-11-17", desc: "Nồi cơm điện mới thay nồi cũ hỏng", cat: "mua-sam", amount: 1190000 },
  { date: "2026-11-18", desc: "Grab đưa đón Bảo đi học khi trời mưa", cat: "di-lai", amount: 210000 },
  { date: "2026-11-19", desc: "Siêu thị WinMart tuần 3", cat: "an-uong", amount: 1180000 },
  { date: "2026-11-20", desc: "Thuốc cảm và vitamin cho cả nhà", cat: "y-te", amount: 240000 },
  { date: "2026-11-21", desc: "Quà sinh nhật bạn cùng lớp của An", cat: "giai-tri", amount: 550000 },
  { date: "2026-11-22", desc: "Đi chợ, hoa quả và đồ khô", cat: "an-uong", amount: 870000 },
  { date: "2026-11-24", desc: "Xăng xe máy", cat: "di-lai", amount: 360000 },
  { date: "2026-11-25", desc: "Siêu thị WinMart tuần 4", cat: "an-uong", amount: 1150000 }
];

/* Savings goals. Saved amounts are the running totals in the family fund. */
var GOALS = [
  { id: "du-hoc",    name: "Quỹ du học cho An",  target: 120000000, saved: 46500000, deadline: "Tháng 6/2029", note: "Dành cho 2 năm học phổ thông ở nước ngoài của An." },
  { id: "sua-nha",   name: "Sửa nhà",            target: 80000000,  saved: 28000000, deadline: "Tháng 12/2027", note: "Sửa bếp và làm lại phòng tắm trước Tết 2028." },
  { id: "khan-cap",  name: "Quỹ khẩn cấp",       target: 60000000,  saved: 41000000, deadline: "Tháng 6/2027", note: "Đủ chi 6 tuần nếu một người mất thu nhập." }
];

/* Bills of the month: what is due, when, and whether it is paid. */
var BILLS = [
  { name: "Tiền thuê nhà tháng 11", amount: 6500000, due: "2026-11-01", paid: true },
  { name: "Tiền điện tháng 10", amount: 1120000, due: "2026-11-05", paid: true },
  { name: "Tiền nước tháng 10", amount: 280000, due: "2026-11-05", paid: true },
  { name: "Internet và truyền hình", amount: 330000, due: "2026-11-05", paid: true },
  { name: "Học phí tiếng Anh của An", amount: 2200000, due: "2026-11-07", paid: true },
  { name: "Học phí piano của Bảo", amount: 1500000, due: "2026-11-10", paid: true },
  { name: "Bảo hiểm y tế gia đình", amount: 1050000, due: "2026-11-15", paid: true },
  { name: "Cước điện thoại 2 số", amount: 360000, due: "2026-11-27", paid: false },
  { name: "Bảo hiểm nhân thọ (kỳ quý)", amount: 2400000, due: "2026-11-28", paid: false },
  { name: "Tiền điện tháng 11 (dự kiến)", amount: 1180000, due: "2026-12-05", paid: false }
];

/* Total spending, June–November 2026. November is the projection for the whole
   month (29.050.000đ spent to 26/11 plus the usual last-four-days spending). */
var MONTHLY = [
  { month: "T6/2026", spent: 38400000, note: "Nghỉ hè, ít học phí" },
  { month: "T7/2026", spent: 40150000, note: "Chuyến về quê nội 3 ngày" },
  { month: "T8/2026", spent: 39200000, note: "Mua sách vở chuẩn bị năm học" },
  { month: "T9/2026", spent: 41800000, note: "Đóng học phí học kỳ 1" },
  { month: "T10/2026", spent: 43600000, note: "Cao nhất: học phí + sửa điều hòa 3,2 triệu" },
  { month: "T11/2026", spent: 40900000, note: "Dự kiến cả tháng, tính đến 26/11 đã chi 29,05 triệu" }
];

/* --- Derived figures: every view reads these, never its own copy. --- */
function catById(id) {
  for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i];
  return null;
}
function spentByCat(id) {
  var s = 0;
  for (var i = 0; i < TRANSACTIONS.length; i++) if (TRANSACTIONS[i].cat === id) s += TRANSACTIONS[i].amount;
  return s;
}
function totalSpent() {
  var s = 0;
  for (var i = 0; i < TRANSACTIONS.length; i++) s += TRANSACTIONS[i].amount;
  return s;
}
function totalBudget() {
  var s = 0;
  for (var i = 0; i < CATEGORIES.length; i++) s += CATEGORIES[i].budget;
  return s;
}
function remainingToSpend() { return INCOME.total - INCOME.savingsPlanned - totalSpent(); }
function unpaidBillsTotal() {
  var s = 0;
  for (var i = 0; i < BILLS.length; i++) if (!BILLS[i].paid) s += BILLS[i].amount;
  return s;
}
function totalSaved() {
  var s = 0;
  for (var i = 0; i < GOALS.length; i++) s += GOALS[i].saved;
  return s;
}
function fmt(n) {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
}
function fmtShort(n) {
  if (n >= 1000000) {
    var v = n / 1000000;
    return (Math.round(v * 10) / 10).toString().replace(".", ",") + "tr";
  }
  return Math.round(n / 1000) + " nghìn";
}
function fmtDate(iso) {
  var p = iso.split("-");
  return p[2] + "/" + p[1] + "/" + p[0];
}
function pct(part, whole) { return whole > 0 ? Math.round(part / whole * 1000) / 10 : 0; }
