/* Hearthside Budget — charts.js
   Hand-drawn SVG charts, no library: a donut of spending by category and a
   bar chart of the last six months. Both take plain arrays and return SVG text. */
"use strict";

/* Donut: one ring segment per category, sized by its share of total spending.
   Uses stroke-dasharray on circles so the ring is exact, not approximated. */
function donutSVG(rows, size) {
  size = size || 260;
  var cx = size / 2, cy = size / 2, r = size / 2 - 18, sw = 34;
  var total = 0, i;
  for (i = 0; i < rows.length; i++) total += rows[i].value;
  var circ = 2 * Math.PI * r;
  var offset = 0, parts = "";
  for (i = 0; i < rows.length; i++) {
    var frac = total > 0 ? rows[i].value / total : 0;
    var len = Math.max(frac * circ - 2, 0.5);
    parts += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + rows[i].color +
      '" stroke-width="' + sw + '" stroke-dasharray="' + len.toFixed(1) + ' ' + (circ - len).toFixed(1) +
      '" stroke-dashoffset="' + (-offset).toFixed(1) + '" />';
    offset += frac * circ;
  }
  var center = '<text x="' + cx + '" y="' + (cy - 4) + '" class="donut-center" font-size="15" fill="#7a6558">Đã chi tháng 11</text>' +
    '<text x="' + cx + '" y="' + (cy + 22) + '" class="donut-center" font-size="19" font-weight="800" fill="#3a2a20">' + fmtShort(total) + '</text>';
  return '<svg class="chart" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Biểu đồ tròn chi tiêu theo danh mục">' +
    '<g transform="rotate(-90 ' + cx + ' ' + cy + ')">' + parts + '</g>' + center + '</svg>';
}

/* Vertical bar chart of monthly spending, with value labels on each bar. */
function barsSVG(months, width, height) {
  width = width || 640; height = height || 260;
  var padL = 8, padB = 34, padT = 30;
  var max = 0, i;
  for (i = 0; i < months.length; i++) if (months[i].spent > max) max = months[i].spent;
  var top = max * 1.12;
  var slot = (width - padL * 2) / months.length;
  var barW = Math.min(64, slot * 0.58);
  var out = '<svg class="chart" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Biểu đồ cột chi tiêu 6 tháng">';
  for (i = 0; i < months.length; i++) {
    var h = (months[i].spent / top) * (height - padT - padB);
    var x = padL + slot * i + (slot - barW) / 2;
    var y = height - padB - h;
    var hot = months[i].month === "T10/2026";
    var last = months[i].month === "T11/2026";
    out += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + h.toFixed(1) +
      '" rx="6" fill="' + (hot ? "#c2571b" : (last ? "#e9a23b" : "#4e7a51")) + '" />';
    out += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (y - 8).toFixed(1) +
      '" text-anchor="middle" font-size="13" font-weight="700" fill="#3a2a20">' + fmtShort(months[i].spent) + '</text>';
    out += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (height - 12) +
      '" text-anchor="middle" font-size="13" fill="#7a6558">' + months[i].month + '</text>';
  }
  out += '<line x1="' + padL + '" y1="' + (height - padB) + '" x2="' + (width - padL) + '" y2="' + (height - padB) + '" stroke="#ecdcc8" stroke-width="2" />';
  return out + '</svg>';
}
