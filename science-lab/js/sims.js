/* ડિજિટલ પ્રયોગ – સિમ્યુલેશન | Created By : સંજય કતબા */
(function () {
'use strict';
var SIM = window.SIM = window.SIM || {};
var L = window.LAB;
function E(t) { return L.esc(t); }
function q(s, r) { return r.querySelector(s); }
function qa(s, r) { return Array.prototype.slice.call(r.querySelectorAll(s)); }
function seg(ic) {
  if (window.Intl && Intl.Segmenter) return Array.from(new Intl.Segmenter('en', {granularity: 'grapheme'}).segment(ic || '')).map(function (s) { return s.segment; }).filter(function (s) { return s.trim(); });
  return Array.from(ic || '').filter(function (c) { return c.trim(); });
}
SIM._seg = seg;
function ems(ic, size) { return '<span style="font-size:' + (size || 48) + 'px;line-height:1.1">' + seg(ic).join('') + '</span>'; }

/* ===== generic: time-lapse ===== */
SIM.tl = function (box, c, api) {
  var f = c.f, i = 0, seen = {0: 1}, done = false, tm = null;
  box.innerHTML = '<div class="stage" style="height:220px"></div><div class="read" id="tt"></div><div class="msg" id="tc"></div>' +
    '<div class="ctr"><input type="range" min="0" max="' + (f.length - 1) + '" value="0" aria-label="સમય"><button class="sbtn y" id="pl">▶ સમય આગળ વધારો</button></div>';
  var stg = q('.stage', box), rg = q('input', box);
  function show() {
    var fr = f[i]; L.playStage(stg, fr[1], fr[3] || (i ? 'grow' : 'none'), fr[0]);
    q('#tt', box).textContent = '⏱️ ' + fr[0]; q('#tc', box).textContent = fr[2] || '';
    seen[i] = 1; if (fr[2] && i) api.speak(fr[2]);
    if (!done && Object.keys(seen).length === f.length) { done = true; api.done({head: c.head || ['સમય', 'અવલોકન'], rows: f.map(function (x) { return [x[0], x[2] || '']; })}); }
  }
  rg.oninput = function () { i = +rg.value; show(); };
  q('#pl', box).onclick = function () {
    clearInterval(tm); if (i >= f.length - 1) { i = 0; }
    tm = setInterval(function () { if (i >= f.length - 1) { clearInterval(tm); return; } i++; rg.value = i; show(); }, 1600);
  };
  show();
};

/* ===== generic: side-by-side panels over time ===== */
SIM.panels = function (box, c, api) {
  var T = c.times, i = 0, seen = {}, done = false, tm;
  box.innerHTML = '<div class="read" id="tt"></div><div style="display:grid;gap:8px;grid-template-columns:repeat(' + c.cols.length + ',1fr)" id="pg"></div>' +
    '<div class="ctr"><input type="range" min="0" max="' + (T.length - 1) + '" value="0" aria-label="સમય"><button class="sbtn y" id="pl">▶ સમય આગળ વધારો</button></div><div class="msg" id="pm"></div>';
  var rg = q('input', box);
  function show() {
    q('#tt', box).textContent = '⏱️ ' + T[i];
    q('#pg', box).innerHTML = c.cols.map(function (col) {
      var ic = col[1][Math.min(i, col[1].length - 1)], cap = (col[2] || [])[Math.min(i, (col[2] || []).length - 1)] || '';
      return '<div style="background:#fff;border:1px solid var(--line);border-radius:14px;padding:8px;text-align:center"><div style="font-weight:800;color:var(--navy);font-size:14px;min-height:38px">' + E(col[0]) + '</div>' +
        '<div style="height:92px;display:flex;align-items:flex-end;justify-content:center;background:linear-gradient(180deg,#eef6ff 0 65%,#e7dcc6 65%);border-radius:10px">' + ems(ic, 46) + '</div><div style="font-size:13px;min-height:36px;margin-top:4px">' + E(cap) + '</div></div>';
    }).join('');
    seen[i] = 1;
    if (!done && Object.keys(seen).length === T.length) {
      done = true; q('#pm', box).textContent = c.msg || 'બધા સમયનાં અવલોકન જોયાં!';
      api.done({head: c.head || ['સ્થિતિ', 'અંતિમ અવલોકન'], rows: c.cols.map(function (col) { var caps = col[2] || []; return [col[0], caps[caps.length - 1] || '']; })});
    }
  }
  rg.oninput = function () { i = +rg.value; show(); };
  q('#pl', box).onclick = function () { clearInterval(tm); if (i >= T.length - 1) i = 0; tm = setInterval(function () { if (i >= T.length - 1) { clearInterval(tm); return; } i++; rg.value = i; show(); }, 1500); };
  show();
};

/* ===== generic: sort into bins ===== */
SIM.sort = function (box, c, api) {
  var sel = null, left = c.items.length, put = c.bins.map(function () { return []; });
  box.innerHTML = '<p class="hint" style="text-align:center">પહેલાં નીચેની વસ્તુ પર ટચ કરો, પછી સાચા ખાના પર ટચ કરો.</p><div class="pool" id="pool">' +
    L.shuffle(c.items.map(function (it, i) { return i; })).map(function (i) { return '<button class="chip" data-i="' + i + '">' + E(c.items[i][0]) + '</button>'; }).join('') + '</div>' +
    '<div class="bins">' + c.bins.map(function (b, j) { return '<div class="bin" data-j="' + j + '" role="button" tabindex="0"><h4>' + E(b) + '</h4><div class="in"></div></div>'; }).join('') + '</div><div class="msg" id="sm"></div>';
  qa('#pool .chip', box).forEach(function (ch) { ch.onclick = function () { qa('.chip.sel', box).forEach(function (x) { x.classList.remove('sel'); }); sel = ch; ch.classList.add('sel'); L.beep('tick'); }; });
  qa('.bin', box).forEach(function (bn) {
    bn.onclick = function () {
      if (!sel) { api.toast('પહેલાં કોઈ વસ્તુ પસંદ કરો.'); return; }
      var it = c.items[+sel.dataset.i], j = +bn.dataset.j;
      if (it[1] === j) {
        sel.classList.remove('sel'); sel.classList.add('ok'); sel.disabled = true; q('.in', bn).appendChild(sel); put[j].push(it[0]); sel = null; left--; L.beep('ok');
        if (it[2]) api.toast(it[2]);
        if (!left) { q('#sm', box).textContent = '🎉 બધું સાચા ખાનામાં ગોઠવાઈ ગયું!'; api.done({head: ['જૂથ', 'વસ્તુઓ'], rows: c.bins.map(function (b, k) { return [b, put[k].join(', ')]; })}); }
      } else { sel.classList.remove('bad'); void sel.offsetWidth; sel.classList.add('bad'); api.miss(); L.beep('no'); api.toast(it[2] || 'ફરી વિચારો!'); }
    };
  });
};

/* ===== generic: match pairs ===== */
SIM.match = function (box, c, api) {
  var k = 0, P = c.pairs;
  box.innerHTML = '<p class="hint" style="text-align:center">' + E(c.hint || 'દરેક ખાલી ખાના માટે નીચેથી સાચો જવાબ પસંદ કરો.') + '</p><div class="pairs">' +
    P.map(function (p, i) { return '<div class="pair"><div class="lt">' + E(p[0]) + '</div><div class="ar">➜</div><div class="rt" data-i="' + i + '">' + (i === 0 ? '👉 ?' : '') + '</div></div>'; }).join('') +
    '</div><div class="pool" id="pool">' + L.shuffle(P.map(function (p, i) { return i; })).map(function (i) { return '<button class="chip" data-i="' + i + '">' + E(P[i][1]) + '</button>'; }).join('') + '</div><div class="msg" id="mm"></div>';
  qa('#pool .chip', box).forEach(function (ch) {
    ch.onclick = function () {
      var slot = q('.rt[data-i="' + k + '"]', box);
      if (P[+ch.dataset.i][1] === P[k][1]) {
        slot.textContent = P[k][1]; slot.classList.add('ok'); ch.remove(); L.beep('ok'); k++;
        var nx = q('.rt[data-i="' + k + '"]', box); if (nx) nx.textContent = '👉 ?';
        if (k === P.length) { q('#mm', box).textContent = '🎉 બધાં જોડકાં સાચાં!'; api.done({head: c.head || ['પ્રશ્ન', 'જવાબ'], rows: P.map(function (p) { return [p[0], p[1]]; })}); }
      } else { ch.classList.remove('bad'); void ch.offsetWidth; ch.classList.add('bad'); api.miss(); L.beep('no'); }
    };
  });
};

/* ===== generic: put in correct order ===== */
SIM.order = function (box, c, api) {
  var k = 0, it = c.items;
  box.innerHTML = '<p class="hint" style="text-align:center">' + E(c.hint || 'સાચા ક્રમમાં એક પછી એક ટચ કરો.') + '</p><div class="olist" id="ol"></div><div class="pool" id="pool">' +
    L.shuffle(it.map(function (x, i) { return i; })).map(function (i) { return '<button class="chip" data-i="' + i + '">' + E(it[i]) + '</button>'; }).join('') + '</div><div class="msg" id="om"></div>';
  qa('#pool .chip', box).forEach(function (ch) {
    ch.onclick = function () {
      if (+ch.dataset.i === k) { k++; ch.classList.add('ok'); ch.disabled = true; ch.innerHTML = '<b>' + k + '</b>' + E(it[k - 1]); q('#ol', box).appendChild(ch); L.beep('ok');
        if (k === it.length) { q('#om', box).textContent = '🎉 સાચો ક્રમ!'; api.done({head: ['ક્રમ', c.col || 'તબક્કો'], rows: it.map(function (x, i) { return [i + 1, x]; })}); }
      } else { ch.classList.remove('bad'); void ch.offsetWidth; ch.classList.add('bad'); api.miss(); L.beep('no'); }
    };
  });
};

/* ===== generic: number answers ===== */
SIM.calc = function (box, c, api) {
  box.innerHTML = (c.pic ? '<div style="text-align:center;font-size:44px">' + seg(c.pic).join('') + '</div>' : '') + (c.info ? '<div class="aim">' + c.info + '</div>' : '') +
    c.qs.map(function (x, i) { return '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;background:#fff;border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin-top:8px"><span style="flex:1;min-width:180px;font-weight:600">' + E(x[0]) + '</span><span><input class="inp" inputmode="decimal" data-i="' + i + '"> ' + E(x[2] || '') + ' <button class="sbtn" data-c="' + i + '">તપાસો</button></span><span class="hint" id="h' + i + '" style="width:100%"></span></div>'; }).join('') + '<div class="msg" id="cm"></div>';
  var ok = {};
  qa('[data-c]', box).forEach(function (b) {
    b.onclick = function () {
      var i = +b.dataset.c, x = c.qs[i], v = parseFloat(String(q('[data-i="' + i + '"]', box).value).replace(',', '.'));
      var h = q('#h' + i, box);
      if (!isNaN(v) && Math.abs(v - x[1]) <= (x[3] || 0.001)) { ok[i] = v; h.innerHTML = '<span style="color:var(--green);font-weight:700">✔ સાચું! ' + E(x[4] || '') + '</span>'; L.beep('ok'); b.disabled = true; }
      else { api.miss(); L.beep('no'); h.innerHTML = '<span style="color:var(--red);font-weight:700">✘ ફરી ગણો. ' + E(x[5] || '') + '</span>'; }
      if (Object.keys(ok).length === c.qs.length) { q('#cm', box).textContent = '🎉 બધા જવાબ સાચા!'; api.done({head: ['પ્રશ્ન', 'જવાબ'], rows: c.qs.map(function (x) { return [x[0], x[1] + ' ' + (x[2] || '')]; })}); }
    };
  });
};

/* ===== generic: readings over time ===== */
SIM.series = function (box, c, api) {
  var i = 0, rows = [], tm;
  box.innerHTML = (c.pic ? '<div style="text-align:center;font-size:46px">' + seg(c.pic).join('') + '</div>' : '') +
    '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap" id="dsp"></div><div class="read" id="tt" style="margin-top:6px"></div>' +
    '<div class="ctr"><button class="sbtn y" id="rec">📝 અવલોકન નોંધો</button></div><div class="tblw" id="tb"></div><div class="msg" id="sm"></div>';
  function show() {
    q('#tt', box).textContent = '⏱️ ' + c.times[i];
    q('#dsp', box).innerHTML = c.s.map(function (s) { return '<div style="background:#0a1a44;color:#7CFC9B;border-radius:14px;padding:10px 16px;min-width:130px;text-align:center;font-family:monospace"><div style="color:#ffc928;font-family:BB,sans-serif;font-size:13px">' + E(s.n) + '</div><div style="font-size:28px;font-weight:800">' + s.v[i] + ' ' + E(s.u || '') + '</div></div>'; }).join('');
  }
  function table() { q('#tb', box).innerHTML = L.tableHTML(['સમય'].concat(c.s.map(function (s) { return s.n + (s.u ? ' (' + s.u + ')' : ''); })), rows); }
  q('#rec', box).onclick = function () {
    rows.push([c.times[i]].concat(c.s.map(function (s) { return s.v[i]; }))); table(); L.beep('ok');
    if (i < c.times.length - 1) { i++; q('#rec', box).disabled = true; q('#tt', box).textContent = '⏳ રાહ જુઓ...'; setTimeout(function () { show(); q('#rec', box).disabled = false; }, 900); }
    else { q('#rec', box).disabled = true; q('#sm', box).textContent = c.msg || '🎉 બધાં અવલોકનો નોંધાઈ ગયાં!'; api.done({head: ['સમય'].concat(c.s.map(function (s) { return s.n + (s.u ? ' (' + s.u + ')' : ''); })), rows: rows}); }
  };
  show();
};

/* ===== generic: stopwatch trials ===== */
SIM.stopwatch = function (box, c, api) {
  var t0 = 0, run = false, tm, rows = [], n = c.n || 3;
  box.innerHTML = (c.pic ? '<div style="text-align:center;font-size:46px">' + seg(c.pic).join('') + '</div>' : '') + '<div class="read" style="font-size:44px;font-family:monospace" id="sw">00.0 s</div>' +
    '<div class="ctr"><button class="sbtn y" id="go">▶ શરૂ</button><button class="sbtn" id="st" disabled>⏹ રોકો અને નોંધો</button></div><div class="tblw" id="tb"></div><div class="msg" id="sm">' + E(c.tip || '') + '</div>';
  function tick() { q('#sw', box).textContent = ((Date.now() - t0) / 1000).toFixed(1) + ' s'; }
  q('#go', box).onclick = function () { t0 = Date.now(); run = true; tm = setInterval(tick, 100); this.disabled = true; q('#st', box).disabled = false; L.beep('tick'); };
  q('#st', box).onclick = function () {
    clearInterval(tm); var s = ((Date.now() - t0) / 1000).toFixed(1); rows.push([rows.length + 1, s + ' સેકન્ડ']); q('#tb', box).innerHTML = L.tableHTML([c.col || 'પ્રયત્ન', c.vcol || 'સમય'], rows);
    this.disabled = true; L.beep('ok');
    if (rows.length < n) q('#go', box).disabled = false; else { q('#sm', box).textContent = '🎉 ' + n + ' પ્રયત્ન નોંધાયા!'; api.done({head: [c.col || 'પ્રયત્ન', c.vcol || 'સમય'], rows: rows}); }
  };
};

/* ===== thermometer drawing ===== */
function thermo(x, y, h, min, max, val, opt) {
  opt = opt || {}; var top = y + 16, bot = y + h - 34, span = bot - top;
  var lv = bot - (val - min) / (max - min) * span, s = '';
  s += '<rect x="' + (x - 13) + '" y="' + y + '" width="26" height="' + (h - 18) + '" rx="13" fill="#fff" stroke="#8aa0c8" stroke-width="2"/>';
  s += '<circle cx="' + x + '" cy="' + (y + h - 20) + '" r="17" fill="' + (opt.col || '#e53935') + '" stroke="#8aa0c8" stroke-width="2"/>';
  s += '<rect x="' + (x - 4) + '" y="' + lv + '" width="8" height="' + (bot - lv + 14) + '" fill="' + (opt.col || '#e53935') + '"/>';
  var step = opt.step || 10, minor = opt.minor || 1;
  for (var v = min; v <= max + 0.001; v += minor) {
    var yy = bot - (v - min) / (max - min) * span, big = Math.abs((v - min) % step) < 0.001 || Math.abs((v - min) % step - step) < 0.001;
    if (opt.noMinor && !big) continue;
    s += '<line x1="' + (x + 13) + '" x2="' + (x + 13 + (big ? 14 : 7)) + '" y1="' + yy + '" y2="' + yy + '" stroke="#334" stroke-width="' + (big ? 1.6 : 0.8) + '"/>';
    if (big) s += '<text x="' + (x + 32) + '" y="' + (yy + 4) + '" font-size="11" fill="#223">' + Math.round(v) + '</text>';
  }
  s += '<text x="' + x + '" y="' + (y - 4) + '" font-size="11" text-anchor="middle" fill="#223">°C</text>';
  return s;
}
SIM._thermo = thermo;

/* ===== 6-7.1 three bowls ===== */
SIM.bowls = function (box, c, api) {
  var st = 0;
  box.innerHTML = '<svg viewBox="0 0 360 200" id="bw"></svg><div class="msg" id="bm"></div><div class="ctr" id="bc"></div>';
  var svg = q('#bw', box);
  function bowl(x, lab, col, txt) { return '<g><path d="M' + (x - 48) + ' 110 Q' + x + ' 190 ' + (x + 48) + ' 110 Z" fill="' + col + '" stroke="#5a6a90" stroke-width="2"/><ellipse cx="' + x + '" cy="110" rx="48" ry="10" fill="' + col + '" stroke="#5a6a90" stroke-width="2"/><text x="' + x + '" y="186" font-size="15" text-anchor="middle" font-weight="700" fill="#0a1a44">' + lab + '</text><text x="' + x + '" y="100" font-size="11" text-anchor="middle" fill="#223">' + txt + '</text></g>'; }
  function hand(x, y, tag, flip) { return '<text x="' + x + '" y="' + y + '" font-size="34" text-anchor="middle" transform="' + (flip ? 'scale(-1,1) translate(' + (-2 * x) + ',0)' : '') + '">✋</text>' + (tag ? '<text x="' + x + '" y="' + (y - 34) + '" font-size="12" text-anchor="middle" font-weight="700" fill="#0a1a44">' + tag + '</text>' : ''); }
  function draw() {
    var s = bowl(60, 'A', '#ffb4a2', 'ગરમ ♨️') + bowl(180, 'B', '#cfe6ff', 'નળનું') + bowl(300, 'C', '#a8d8ff', 'બરફ ❄️');
    if (st === 1) s += hand(300, 110, 'ડાબો', true) + hand(60, 110, 'જમણો');
    if (st === 2) s += hand(168, 110, 'ડાબો', true) + hand(192, 110, 'જમણો') + '<text x="120" y="40" font-size="14" fill="#c0392b" font-weight="700">જમણો : "ઠંડું લાગે છે!" 🥶</text><text x="120" y="60" font-size="14" fill="#0a5bd8" font-weight="700">ડાબો : "ગરમ લાગે છે!" 🥵</text>';
    svg.innerHTML = s;
  }
  function ui() {
    var bc = q('#bc', box), bm = q('#bm', box);
    if (st === 0) { bm.textContent = 'જમણો હાથ પાત્ર A (ગરમ) માં અને ડાબો હાથ પાત્ર C (ઠંડું) માં મૂકો.'; bc.innerHTML = '<button class="sbtn y">✋ હાથ A અને C માં મૂકો</button>'; q('button', bc).onclick = function () { st = 1; draw(); L.beep('ok'); wait(); }; }
  }
  function wait() {
    var bc = q('#bc', box), bm = q('#bm', box), n = 6;
    bm.textContent = '⏳ 1-2 મિનિટ હાથ અંદર રાખો... (ઝડપથી બતાવીએ છીએ)'; bc.innerHTML = '';
    var tm = setInterval(function () { n--; bm.textContent = '⏳ ' + (n * 20) + ' સેકન્ડ બાકી...'; if (n <= 0) { clearInterval(tm); bm.textContent = 'હવે બંને હાથ એકસાથે પાત્ર B (નળનું પાણી) માં મૂકો.'; bc.innerHTML = '<button class="sbtn y">✋✋ બંને હાથ B માં</button>'; q('button', bc).onclick = function () { st = 2; draw(); L.beep('win'); bm.textContent = 'એક જ પાણી એક હાથને ઠંડું અને બીજા હાથને ગરમ લાગ્યું!'; api.speak('એક જ પાણી જમણા હાથને ઠંડું અને ડાબા હાથને ગરમ લાગ્યું!'); api.done({head: ['હાથ', 'પહેલાં ક્યાં હતો', 'પાત્ર B માં કેવું લાગ્યું'], rows: [['જમણો', 'A – ગરમ પાણી', 'ઠંડું'], ['ડાબો', 'C – બરફનું પાણી', 'ગરમ']]}); }; } }, 500);
  }
  draw(); ui();
};

/* ===== 6-7.2 digital clinical thermometer ===== */
SIM.digithermo = function (box, c, api) {
  var people = c.people || ['હું', 'મિત્ર 1', 'મિત્ર 2'], k = 0, rows = [], state = 0, val = 0;
  box.innerHTML = '<svg viewBox="0 0 360 120"><rect x="40" y="45" width="230" height="34" rx="17" fill="#fff" stroke="#6b7fa8" stroke-width="2"/><rect x="270" y="55" width="50" height="14" rx="7" fill="#c9d4ea"/><rect x="70" y="51" width="96" height="22" rx="5" fill="#cfe9d7" stroke="#567"/><text id="lcd" x="118" y="68" font-size="17" text-anchor="middle" font-family="monospace" fill="#123">--.-</text><circle cx="210" cy="62" r="10" fill="#2563eb" id="btn"/><text x="210" y="98" font-size="11" text-anchor="middle" fill="#223">reset બટન</text><text x="300" y="45" font-size="11" text-anchor="middle" fill="#223">ટોચ</text></svg>' +
    '<div class="read" id="who"></div><div class="ctr" id="dc"></div><div class="msg" id="dm"></div><div class="tblw" id="tb"></div>';
  var lcd = q('#lcd', box);
  function ui() {
    var dc = q('#dc', box), dm = q('#dm', box);
    q('#who', box).textContent = '👤 ' + people[k] + ' નું તાપમાન';
    var steps = [['🧼 ટોચ સાબુ-પાણીથી ધુઓ', 'ટોચ સાફ થઈ ગઈ.'], ['🔘 reset બટન દબાવો', 'થરમૉમીટર તૈયાર છે.'], ['👅 જીભ નીચે મૂકો', 'બીપ સુધી રાહ જુઓ...'], ['📖 તાપમાન વાંચો', '']];
    dc.innerHTML = '<button class="sbtn y">' + steps[state][0] + '</button>';
    q('button', dc).onclick = function () {
      L.beep('tick');
      if (state === 1) lcd.textContent = 'Lo';
      if (state === 2) { this.disabled = true; var n = 0; var tm = setInterval(function () { n++; lcd.textContent = (34 + n * 0.4).toFixed(1); if (n >= 7) { clearInterval(tm); val = (36.3 + Math.random() * 1.0).toFixed(1); lcd.textContent = val; L.beep('ok'); dm.textContent = '🔔 બીપ! હવે મોઢામાંથી કાઢીને વાંચો.'; state = 3; ui(); } }, 280); return; }
      if (state === 3) { dm.innerHTML = 'વાંચન : <b>' + val + ' °C</b> – નોંધાઈ ગયું. ટોચ ફરી સાફ કરો.'; rows.push([people[k], val + ' °C']); q('#tb', box).innerHTML = L.tableHTML(['વ્યક્તિ', 'શરીરનું તાપમાન'], rows); k++; state = 0; lcd.textContent = '--.-';
        if (k >= people.length) { dc.innerHTML = ''; api.done({head: ['વ્યક્તિ', 'શરીરનું તાપમાન'], rows: rows, note: 'મોટા ભાગના લોકોનું તાપમાન 36.5 °C થી 37.5 °C વચ્ચે આવ્યું; સરેરાશ લગભગ 37 °C.'}); return; } ui(); return; }
      dm.textContent = steps[state][1]; state++; ui();
    };
  }
  ui();
};

/* ===== 6-7.3/7.4/7.5 laboratory thermometer ===== */
SIM.labthermo = function (box, c, api) {
  var mode = c.mode;
  if (mode === 'dip') {
    var target = c.temp || (40 + Math.round(Math.random() * 12)), cur = 26, dipped = false, tm;
    box.innerHTML = '<svg viewBox="0 0 360 300" id="lt"></svg><div class="ctr"><button class="sbtn y" id="dp">🌡️ થરમૉમીટર પાણીમાં ડુબાડો</button><button class="sbtn" id="out" disabled>⬆️ બહાર કાઢો</button></div><div class="ctr"><label>વાંચન : <input class="inp" id="v" inputmode="decimal"> °C</label><button class="sbtn g" id="ck">તપાસો</button></div><div class="msg" id="lm"></div>';
    var svg = q('#lt', box);
    function draw() {
      var s = '<rect x="150" y="190" width="120" height="90" rx="8" fill="#d9ecff" stroke="#6b7fa8" stroke-width="2"/><rect x="152" y="215" width="116" height="63" fill="#9fd0ff"/>' + (dipped ? '<text x="232" y="210" font-size="20">♨️</text>' : '');
      s += '<g transform="translate(0,' + (dipped ? 60 : 0) + ')">' + thermo(200, 10, 240, -10, 110, cur, {step: 10, minor: 1}) + '</g>';
      svg.innerHTML = s;
    }
    draw();
    q('#dp', box).onclick = function () { dipped = true; this.disabled = true; L.beep('tick'); clearInterval(tm); tm = setInterval(function () { if (cur < target) { cur += 1; draw(); } else { clearInterval(tm); q('#lm', box).textContent = 'સ્તંભ ચડતો અટકી ગયો. હવે થરમૉમીટર પાણીમાં હોય ત્યારે જ વાંચો.'; q('#out', box).disabled = false; } }, 120); };
    q('#out', box).onclick = function () { dipped = false; draw(); clearInterval(tm); tm = setInterval(function () { if (cur > 27) { cur -= 1; draw(); } else clearInterval(tm); }, 160); q('#lm', box).textContent = 'જુઓ! બહાર કાઢતાં જ સ્તંભ નીચે ઊતરવા લાગ્યો. તેથી પાણીમાં હોય ત્યારે જ વાંચન લેવું.'; api.speak('બહાર કાઢતાં જ સ્તંભ નીચે ઊતરવા લાગ્યો.'); };
    q('#ck', box).onclick = function () { var v = parseFloat(q('#v', box).value); if (Math.abs(v - target) <= 1) { L.beep('ok'); q('#lm', box).textContent = '✔ સાચું! પાણીનું તાપમાન ' + target + ' °C છે.'; api.done({head: ['વિગત', 'અવલોકન'], rows: [['હૂંફાળા પાણીનું તાપમાન', target + ' °C'], ['બહાર કાઢતાં', 'સ્તંભ નીચે ઊતર્યો']]}); } else { api.miss(); L.beep('no'); q('#lm', box).textContent = '✘ ફરી જુઓ: પ્રવાહી સ્તંભની ટોચ કયા કાપા પાસે છે? (1 નાનો કાપો = 1 °C)'; } };
    return;
  }
  /* range + least count */
  box.innerHTML = '<svg viewBox="0 0 360 300"><g>' + thermo(110, 10, 280, -10, 110, 25, {step: 10, minor: 1}) + '</g><g transform="translate(200,40)"><rect x="0" y="0" width="140" height="150" rx="10" fill="#fff" stroke="#6b7fa8"/><text x="70" y="18" font-size="12" text-anchor="middle" fill="#0a1a44" font-weight="700">વિવર્ધિત ભાગ (0 થી 10)</text>' +
    (function () { var s = ''; for (var i = 0; i <= 10; i++) { var y = 135 - i * 11; s += '<line x1="30" x2="' + (i % 10 === 0 ? 70 : 52) + '" y1="' + y + '" y2="' + y + '" stroke="#223" stroke-width="' + (i % 10 === 0 ? 2 : 1) + '"/>'; if (i % 10 === 0) s += '<text x="78" y="' + (y + 4) + '" font-size="12">' + i + ' °C</text>'; } return s; })() + '<rect x="20" y="20" width="8" height="118" fill="#fff" stroke="#8aa0c8"/></g></svg>';
  var qs = mode === 'range' ? [['આ થરમૉમીટર માપી શકે તે લઘુત્તમ તાપમાન', -10, '°C', 0, 'સૌથી નીચેનો આંક −10 °C છે.'], ['આ થરમૉમીટર માપી શકે તે મહત્તમ તાપમાન', 110, '°C', 0, 'સૌથી ઉપરનો આંક 110 °C છે.']]
    : [['બે મોટા કાપા વચ્ચે તાપમાનનો તફાવત', 10, '°C', 0], ['બે મોટા કાપા વચ્ચે નાના વિભાગો', 10, '', 0], ['એક નાનો વિભાગ કેટલું તાપમાન દર્શાવે? (લઘુત્તમ માપ)', 1, '°C', 0, '10 ÷ 10 = 1 °C']];
  var wrap = document.createElement('div'); box.appendChild(wrap);
  SIM.calc(wrap, {qs: qs}, {done: function (r) { api.done({head: r.head, rows: r.rows, note: mode === 'range' ? 'આ થરમૉમીટરનો વિસ્તાર −10 °C થી 110 °C છે.' : 'આ થરમૉમીટરનું લઘુત્તમ માપ 1 °C છે.'}); }, miss: api.miss, toast: api.toast});
};

/* ===== 8.10 cloud in a bottle ===== */
SIM.cloud = function (box, c, api) {
  var smoke = false, sq = 0, haze = 0;
  box.innerHTML = '<svg viewBox="0 0 360 260" id="cb"></svg><div class="ctr"><button class="sbtn y" id="sq">🤏 બોટલ દબાવો અને છોડો</button><button class="sbtn" id="sm">🔥 સળગાવેલા કાગળનો ધુમાડો ઉમેરો</button></div><div class="msg" id="cm"></div>';
  var svg = q('#cb', box);
  function draw(press) {
    var w = press ? 70 : 84;
    svg.innerHTML = '<rect x="168" y="20" width="24" height="22" rx="4" fill="#2563eb"/><path d="M' + (180 - w / 2) + ' 60 Q180 40 ' + (180 + w / 2) + ' 60 L' + (180 + w) + ' 90 L' + (180 + w) + ' 230 Q180 250 ' + (180 - w) + ' 230 L' + (180 - w) + ' 90 Z" fill="rgba(200,230,255,.5)" stroke="#6b7fa8" stroke-width="2"/>' +
      '<rect x="' + (182 - w) + '" y="190" width="' + (2 * w - 4) + '" height="40" fill="#9fd0ff" opacity=".85"/>' +
      '<ellipse cx="180" cy="140" rx="' + (w - 10) + '" ry="45" fill="#fff" opacity="' + haze + '"/>' + (smoke ? '<text x="180" y="120" font-size="12" text-anchor="middle" fill="#556">ધુમાડાના રજકણો</text>' : '');
  }
  draw(false);
  q('#sq', box).onclick = function () {
    sq++; draw(true); L.beep('tick'); setTimeout(function () { if (smoke) haze = Math.min(0.85, haze + 0.17); draw(false);
      q('#cm', box).textContent = smoke ? (haze > 0.6 ? '☁️ બોટલમાં વાદળ જેવું ધૂંધળાપણું દેખાય છે!' : 'ધૂંધળાપણું વધી રહ્યું છે... હજુ દબાવો.') : (sq > 3 ? 'ખાસ કંઈ બદલાયું નથી. હવે ધુમાડો ઉમેરીને ફરી કરો.' : 'દબાવતા રહો...');
      if (smoke && haze > 0.6) { api.speak('બોટલમાં વાદળ બન્યું!'); api.done({head: ['સ્થિતિ', 'અવલોકન'], rows: [['માત્ર પાણી, દબાવ્યું', 'ખાસ ફેરફાર નહીં'], ['ધુમાડો ઉમેરી દબાવ્યું', 'વાદળ જેવું ધૂંધળાપણું']]}); }
    }, 260);
  };
  q('#sm', box).onclick = function () { smoke = true; this.disabled = true; L.beep('ok'); draw(false); q('#cm', box).textContent = 'ધુમાડો ઉમેર્યો (સાવચેતીથી!). હવે ફરીથી બોટલ દબાવો અને છોડો.'; };
};

/* ===== 9.1 winnowing ===== */
SIM.winnow = function (box, c, api) {
  var n = 0, husk = [], i;
  for (i = 0; i < 14; i++) husk.push({x: 120 + Math.random() * 120, y: 150 + Math.random() * 30, gone: false});
  box.innerHTML = '<svg viewBox="0 0 360 220" id="wn"></svg><div class="ctr"><button class="sbtn y" id="bl">💨 ફૂંક મારો / પવન</button></div><div class="msg" id="wm">' + E(c.tip || 'ફોતરાં હલકાં છે, દાણા ભારે છે.') + '</div>';
  var svg = q('#wn', box);
  function draw() {
    var s = '<path d="M90 160 Q180 230 270 160 Z" fill="#e7c98f" stroke="#a0763a" stroke-width="2"/>';
    for (var k = 0; k < 10; k++) s += '<ellipse cx="' + (140 + k * 9) + '" cy="' + (178 - (k % 3) * 5) + '" rx="6" ry="4" fill="#b5651d" stroke="#7a3e0c"/>';
    husk.forEach(function (h) { s += '<path d="M' + h.x + ' ' + h.y + ' q4 -6 8 0" stroke="#d9b48a" stroke-width="3" fill="none"/>'; });
    svg.innerHTML = s;
  }
  draw();
  q('#bl', box).onclick = function () {
    n++; L.beep('tick');
    husk.forEach(function (h) { if (Math.random() < 0.5) { h.x += 60 + Math.random() * 80; h.y -= 30 + Math.random() * 40; } });
    draw();
    var left = husk.filter(function (h) { return h.x < 300; }).length;
    if (left === 0 || n >= 5) { husk.forEach(function (h) { h.x = 400; }); draw(); q('#wm', box).textContent = '🎉 હલકાં ફોતરાં ઊડી ગયાં, ભારે દાણા સૂપડામાં રહ્યા!'; api.done({head: ['ઘટક', 'શું થયું?'], rows: [['ફોતરાં (હલકાં)', 'પવનથી ઊડી ગયાં'], ['દાણા (ભારે)', 'સૂપડામાં જ રહ્યા']]}); this.disabled = true; }
  };
};

/* ===== 9.4 filtration ===== */
SIM.filter = function (box, c, api) {
  var st = 0;
  box.innerHTML = '<svg viewBox="0 0 360 270" id="fl"></svg><div class="ctr" id="fc"></div><div class="msg" id="fm"></div>';
  var svg = q('#fl', box);
  function draw(lvl) {
    var s = '<path d="M150 260 L150 200 L135 150 L225 150 L210 200 L210 260 Z" fill="#eef6ff" stroke="#6b7fa8" stroke-width="2"/>';
    s += '<rect x="152" y="' + (258 - lvl) + '" width="56" height="' + lvl + '" fill="#bfe3ff"/>';
    s += '<path d="M120 60 L240 60 L188 130 L188 160 L172 160 L172 130 Z" fill="#fff" stroke="#6b7fa8" stroke-width="2"/>';
    if (st >= 1) s += '<path d="M128 64 L232 64 L180 128 Z" fill="#fafafa" stroke="#999" stroke-dasharray="3 2"/>';
    if (st >= 2) s += '<path d="M150 70 L210 70 L180 108 Z" fill="#8d6e63" opacity=".8"/><text x="250" y="90" font-size="11" fill="#5d4037">કાદવ ગાળણપત્ર પર રહ્યો</text>';
    if (st === 1) s += '<text x="250" y="80" font-size="11" fill="#223">ગાળણપત્રનો શંકુ</text>';
    s += '<text x="60" y="240" font-size="12" fill="#223">કોનિકલ ફ્લાસ્ક</text>';
    svg.innerHTML = s;
  }
  var steps = [['📄 ગાળણપત્રની બે ગડી વાળી શંકુ બનાવી ગળણીમાં મૂકો', 'શંકુ ગળણીમાં બરાબર બેસી ગયો.'], ['🫗 કાદવવાળું પાણી ધીમે ધીમે રેડો', '']];
  function ui() {
    var fc = q('#fc', box); fc.innerHTML = st < 2 ? '<button class="sbtn y">' + steps[st][0] + '</button>' : '';
    if (st < 2) q('button', fc).onclick = function () {
      L.beep('tick'); st++;
      if (st === 2) { var l = 0, tm = setInterval(function () { l += 4; draw(l); if (l >= 48) { clearInterval(tm); q('#fm', box).textContent = '🎉 ફ્લાસ્કમાં સ્વચ્છ પાણી, ગાળણપત્ર પર કાદવ!'; api.speak('ફ્લાસ્કમાં સ્વચ્છ પાણી ભેગું થયું અને કાદવ ગાળણપત્ર પર રહી ગયો.'); api.done({head: ['ભાગ', 'અવલોકન'], rows: [['ગાળણપત્ર પર (અવશેષ)', 'કાદવના કણો'], ['ફ્લાસ્કમાં (ગાળણ)', 'સ્વચ્છ પાણી']]}); } }, 200); }
      else { draw(0); q('#fm', box).textContent = steps[0][1]; }
      ui();
    };
  }
  draw(0); ui();
};

/* ===== 11.2 pinwheel ===== */
SIM.pinwheel = function (box, c, api) {
  var sp = 0, ang = 0, tm, max = 0;
  box.innerHTML = '<svg viewBox="0 0 360 240"><line x1="180" y1="120" x2="180" y2="235" stroke="#8d6e63" stroke-width="6"/><g id="pw" transform="translate(180 120)">' +
    ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'].map(function (col, i) { return '<path d="M0 0 L0 -70 L45 -25 Z" fill="' + col + '" transform="rotate(' + (i * 90) + ')"/>'; }).join('') + '<circle r="6" fill="#333"/></g></svg>' +
    '<div class="ctr"><label>💨 પવનની ઝડપ <input type="range" min="0" max="10" value="0" id="w"></label></div><div class="msg" id="pm">પવનની ઝડપ વધારો અને ફરકડી જુઓ.</div>';
  var g = q('#pw', box);
  tm = setInterval(function () { ang += sp * 4; g.setAttribute('transform', 'translate(180 120) rotate(' + ang + ')'); }, 40);
  q('#w', box).oninput = function () {
    sp = +this.value; max = Math.max(max, sp);
    q('#pm', box).textContent = sp === 0 ? 'પવન નથી → ફરકડી ઊભી છે.' : sp < 5 ? 'ધીમો પવન → ફરકડી ધીમે ફરે છે.' : 'ઝડપી પવન → ફરકડી ઝડપથી ફરે છે!';
    if (max >= 8) api.done({head: ['પવન', 'ફરકડી'], rows: [['નથી', 'ફરતી નથી'], ['ધીમો', 'ધીમે ફરે'], ['ઝડપી', 'ઝડપથી ફરે']]});
  };
};

/* ===== 12.x night sky ===== */
SIM.sky = function (box, c, api) {
  var stars = c.stars, found = {}, targets = c.find, k = 0;
  box.innerHTML = '<svg viewBox="0 0 360 240" id="sk" style="background:radial-gradient(circle at 50% 120%,#1d3a7a,#060d24 70%);border-radius:14px"></svg><div class="msg" id="km"></div>';
  var svg = q('#sk', box);
  function draw() {
    var s = '';
    for (var i = 0; i < 40; i++) s += '<circle cx="' + ((i * 97) % 360) + '" cy="' + ((i * 53) % 230) + '" r="0.8" fill="#fff" opacity=".5"/>';
    (c.lines || []).forEach(function (ln) { if (found[ln[2]] || c.showLines) s += '<line x1="' + stars[ln[0]][0] + '" y1="' + stars[ln[0]][1] + '" x2="' + stars[ln[1]][0] + '" y2="' + stars[ln[1]][1] + '" stroke="#ffc928" stroke-width="1.2" opacity=".8"/>'; });
    var lab = {};
    stars.forEach(function (st, i) { var showL = found[st[3]] && st[3] && !lab[st[3]]; if (showL) lab[st[3]] = 1; s += '<circle data-i="' + i + '" cx="' + st[0] + '" cy="' + st[1] + '" r="' + (st[2] || 3) + '" fill="' + (st[4] || '#fff') + '" style="cursor:pointer"/><circle data-i="' + i + '" cx="' + st[0] + '" cy="' + st[1] + '" r="14" fill="transparent" style="cursor:pointer"/>' + (showL ? '<text x="' + (st[0] + 8) + '" y="' + (st[1] - 6) + '" font-size="11" fill="#ffc928">' + E(st[3]) + '</text>' : ''); });
    (c.labels || []).forEach(function (lb) { s += '<text x="' + lb[0] + '" y="' + lb[1] + '" font-size="11" fill="#9fb3e6">' + E(lb[2]) + '</text>'; });
    svg.innerHTML = s;
  }
  function ask() { q('#km', box).textContent = k < targets.length ? '🔭 ' + targets[k][1] : '🎉 બધું શોધી કાઢ્યું!'; }
  svg.addEventListener('click', function (e) {
    var t = e.target.closest('[data-i]'); if (!t || k >= targets.length) return;
    var st = stars[+t.dataset.i];
    if (st[3] === targets[k][0]) { found[st[3]] = 1; L.beep('ok'); api.speak(targets[k][2] || ''); api.toast(targets[k][2] || 'સાચું!'); k++; draw(); ask(); if (k === targets.length) api.done({head: ['શું શોધ્યું?', 'કેવી રીતે ઓળખ્યું?'], rows: targets.map(function (x) { return [x[0], x[2] || '']; })}); }
    else { api.miss(); L.beep('no'); api.toast('આ નથી. ફરી પ્રયત્ન કરો.'); }
  });
  draw(); ask();
};

/* ===== 12.1 connect stars ===== */
SIM.connect = function (box, c, api) {
  var pts = c.pts, lines = [], last = null;
  box.innerHTML = '<svg viewBox="0 0 360 240" id="cs" style="background:#081538;border-radius:14px"></svg><div class="ctr"><input class="inp" id="nm" placeholder="તમારી તરાહનું નામ" style="width:200px"><button class="sbtn" id="clr">🧽 ફરી</button><button class="sbtn y" id="ok">✔ પૂરું</button></div><div class="msg" id="cm">તારાઓ પર એક પછી એક ટચ કરીને રેખા દોરો.</div>';
  var svg = q('#cs', box);
  function draw() {
    var s = lines.map(function (l) { return '<line x1="' + pts[l[0]][0] + '" y1="' + pts[l[0]][1] + '" x2="' + pts[l[1]][0] + '" y2="' + pts[l[1]][1] + '" stroke="#ffc928" stroke-width="2"/>'; }).join('');
    pts.forEach(function (p, i) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i === last ? 6 : 4) + '" fill="' + (i === last ? '#ffc928' : '#fff') + '"/><circle data-i="' + i + '" cx="' + p[0] + '" cy="' + p[1] + '" r="16" fill="transparent" style="cursor:pointer"/>'; });
    svg.innerHTML = s;
  }
  svg.addEventListener('click', function (e) { var t = e.target.closest('[data-i]'); if (!t) return; var i = +t.dataset.i; if (last != null && last !== i) lines.push([last, i]); last = i; L.beep('tick'); draw(); });
  q('#clr', box).onclick = function () { lines = []; last = null; draw(); };
  q('#ok', box).onclick = function () { if (lines.length < 3) { api.toast('ઓછામાં ઓછી 3 રેખા દોરો.'); return; } var nm = q('#nm', box).value.trim() || 'મારી તરાહ'; q('#cm', box).textContent = '🎉 સરસ! તમારી તરાહ : ' + nm; api.done({head: ['વિગત', 'અવલોકન'], rows: [['દોરેલી રેખાઓ', lines.length], ['તરાહનું નામ', nm]]}); };
  draw();
};
})();
