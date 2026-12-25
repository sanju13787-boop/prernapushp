/* ડિજિટલ વિજ્ઞાન પ્રયોગશાળા – engine | Created By : સંજય કતબા */
(function () {
'use strict';
var LAB = window.LAB = window.LAB || {};
LAB.data = LAB.data || {6: [], 7: [], 8: []};
LAB.chapter = function (std, ch, title, ic, acts) {
  acts.forEach(function (a) { a.std = std; a.ch = ch; a.chT = title; a.id = std + '-' + a.n; });
  LAB.data[std].push({std: std, ch: ch, t: title, ic: ic, acts: acts});
  LAB.data[std].sort(function (x, y) { return x.ch - y.ch; });
};
var SIM = window.SIM = window.SIM || {};
var STD_NAME = {6: 'ધોરણ 6', 7: 'ધોરણ 7', 8: 'ધોરણ 8'};
var STD_EM = {6: '🌱', 7: '🔭', 8: '⚡'};
var PDF_BASE = 'pdf/';

/* ---------- helpers ---------- */
var $ = function (s, r) { return (r || document).querySelector(s); };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
LAB.esc = esc;
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
LAB.shuffle = shuffle;
function get(k, d) { try { var v = localStorage.getItem('lab:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
function set(k, v) { try { localStorage.setItem('lab:' + k, JSON.stringify(v)); } catch (e) {} }
LAB.get = get; LAB.set = set;
function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
function splitMat(m) { var i = m.indexOf(' '); return i < 0 ? ['🔹', m] : [m.slice(0, i), m.slice(i + 1)]; }
LAB.splitMat = splitMat;
function allActs() { var r = []; [6, 7, 8].forEach(function (s) { LAB.data[s].forEach(function (c) { r = r.concat(c.acts); }); }); return r; }
function findAct(id) { return allActs().filter(function (a) { return a.id === id; })[0]; }
function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove('show'); }, 2600); }
LAB.toast = toast;

/* ---------- sound ---------- */
var actx = null;
function beep(type) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    var notes = type === 'ok' ? [660, 880] : type === 'win' ? [523, 659, 784, 1046] : type === 'tick' ? [1200] : [220, 180];
    notes.forEach(function (f, i) {
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = type === 'no' ? 'sawtooth' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, actx.currentTime + i * 0.11);
      g.gain.exponentialRampToValueAtTime(type === 'tick' ? 0.05 : 0.18, actx.currentTime + i * 0.11 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + i * 0.11 + 0.2);
      o.connect(g); g.connect(actx.destination); o.start(actx.currentTime + i * 0.11); o.stop(actx.currentTime + i * 0.11 + 0.22);
    });
  } catch (e) {}
}
LAB.beep = beep;
LAB.audio = function () { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); return actx; };

/* ---------- voice (Gujarati text-to-speech) ---------- */
var voiceOn = get('voice', true), guVoice = null, warned = false;
function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  var vs = speechSynthesis.getVoices();
  guVoice = vs.filter(function (v) { return /^gu/i.test(v.lang); })[0] || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function clean(t) { return String(t).replace(/<[^>]+>/g, ' ').replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, ' ').replace(/\s+/g, ' ').trim(); }
function speak(text, btn, force) {
  if (!force && !voiceOn) return;
  if (!('speechSynthesis' in window)) { if (force) toast('આ બ્રાઉઝરમાં અવાજની સુવિધા નથી.'); return; }
  pickVoice();
  if (!guVoice) {
    if (force || !warned) { warned = true; toast('આ ફોનમાં ગુજરાતી અવાજ નથી: Settings → Text-to-speech માં Google ગુજરાતી અવાજ ઉમેરો.'); }
    return;
  }
  speechSynthesis.cancel();
  var u = new SpeechSynthesisUtterance(clean(text));
  u.voice = guVoice; u.lang = guVoice.lang; u.rate = 0.95;
  document.querySelectorAll('.say.speaking').forEach(function (b) { b.classList.remove('speaking'); });
  if (btn) { btn.classList.add('speaking'); u.onend = u.onerror = function () { btn.classList.remove('speaking'); }; }
  speechSynthesis.speak(u);
}
LAB.speak = speak;
function stopSpeak() { if ('speechSynthesis' in window) speechSynthesis.cancel(); }
function sayBtn(text) { return '<button class="say" data-say="' + esc(clean(text)) + '" aria-label="સાંભળો">🔊</button>'; }
LAB.sayBtn = sayBtn;
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-say]'); if (b) { speak(b.getAttribute('data-say'), b, true); }
});

/* ---------- confetti ---------- */
function confetti() {
  var c = document.createElement('div'); c.className = 'confetti';
  var cols = ['#ffc928', '#16a36a', '#2563eb', '#d6453d', '#7c3aed', '#f97316'];
  for (var i = 0; i < 70; i++) { var p = document.createElement('i'); p.style.left = Math.random() * 100 + '%'; p.style.background = cols[i % 6]; p.style.animationDelay = Math.random() * 0.8 + 's'; p.style.animationDuration = 2 + Math.random() * 1.5 + 's'; c.appendChild(p); }
  document.body.appendChild(c); setTimeout(function () { c.remove(); }, 4200);
}

/* ---------- layout ---------- */
var app;
function topbar() {
  return '<header class="top"><div class="wrap">' +
    '<a class="logo" href="#/"><i>🧪</i><span>ડિજિટલ વિજ્ઞાન પ્રયોગશાળા<small>ધોરણ 6 થી 8 · દ્વિતીય સત્ર 2026-27</small></span></a><span class="sp"></span>' +
    '<button class="tbtn' + (voiceOn ? ' on' : '') + '" id="vbtn" aria-label="અવાજ">' + (voiceOn ? '🔊' : '🔇') + '<span class="tx">અવાજ</span></button>' +
    '<a class="tbtn" href="#/" aria-label="હોમ">🏠<span class="tx">હોમ</span></a></div></header>';
}
function footer() {
  return '<footer><div class="wrap"><div class="by">Created By : <span>સંજય કતબા</span></div>' +
    '<div class="soc"><a href="https://www.facebook.com/profile.php?id=61597432856812" target="_blank" rel="noopener"><span class="dot fbk">f</span>પ્રેરણા પુષ્પ</a>' +
    '<a href="https://www.instagram.com/sanju_13787/" target="_blank" rel="noopener"><span class="dot igk">◎</span>@sanju_13787</a>' +
    '<a href="https://whatsapp.com/channel/0029Vb9ibHDKrWQq610bhf24" target="_blank" rel="noopener"><span class="dot wak">✆</span>WhatsApp ચેનલ</a></div></div></footer>';
}
function page(inner) {
  app.innerHTML = topbar() + inner + footer();
  $('#vbtn').onclick = function () { voiceOn = !voiceOn; set('voice', voiceOn); if (!voiceOn) stopSpeak(); else speak('અવાજ ચાલુ છે', null, true); this.classList.toggle('on', voiceOn); this.firstChild.textContent = voiceOn ? '🔊' : '🔇'; };
  window.scrollTo(0, 0);
}
function stars(n) { return '⭐'.repeat(n) + '☆'.repeat(3 - n); }

/* ---------- home ---------- */
function home() {
  var cards = [6, 7, 8].map(function (s) {
    var n = 0, d = 0; LAB.data[s].forEach(function (c) { n += c.acts.length; c.acts.forEach(function (a) { if (get('done:' + a.id)) d++; }); });
    return '<a class="std s' + s + '" href="#/s/' + s + '"><span class="em">' + STD_EM[s] + '</span><span class="big">' + s + '<small>ધોરણ</small></span>' +
      '<span class="meta">' + LAB.data[s].length + ' પ્રકરણ · ' + n + ' પ્રયોગ</span><span class="meta">✅ પૂરા : ' + d + ' / ' + n + '</span><span class="go">પ્રયોગ શરૂ કરો ▶</span></a>';
  }).join('');
  page('<section class="hero"><div class="wrap"><span class="tag">🔬 દ્વિતીય સત્ર 2026-27</span>' +
    '<h1>ડિજિટલ વિજ્ઞાન <b>પ્રયોગશાળા</b></h1><p>ધોરણ 6, 7 અને 8 ના વિજ્ઞાનના પુસ્તકની પ્રવૃત્તિઓ હવે ફોનમાં જાતે કરો – સાધનો ભેગાં કરો, પગલાં સમજો, પ્રયોગ કરો અને પરિણામ મેળવો.</p>' +
    '<div class="bubbles"><span>🧪</span><span>🔭</span><span>🧲</span></div></div></section>' +
    '<main class="wrap"><div class="grid">' + cards + '</div>' +
    '<div class="how card"><h2>🧭 પ્રયોગ કેવી રીતે કરશો?</h2><div class="steps5">' +
    '<div><b>1</b><span><strong>હેતુ અને અનુમાન</strong><br>પ્રયોગ શા માટે છે તે વાંચો અને પહેલાં અનુમાન કરો.</span></div>' +
    '<div><b>2</b><span><strong>સાધનો ભેગાં કરો</strong><br>જરૂરી સાધનો જ પસંદ કરો.</span></div>' +
    '<div><b>3</b><span><strong>પ્રયોગ કરો</strong><br>સાચું પગલું પસંદ કરો, ઍનિમેશન જુઓ અને જાતે માપન કરો.</span></div>' +
    '<div><b>4</b><span><strong>અવલોકન</strong><br>શું જોયું તેના પ્રશ્નોના જવાબ આપો.</span></div>' +
    '<div><b>5</b><span><strong>પરિણામ</strong><br>તમારું પરિણામ-પત્ર મેળવો અને પ્રયોગની PDF ડાઉનલોડ કરો.</span></div></div>' +
    '<p class="hint" style="margin-top:10px">🔊 બટન દબાવવાથી લખાણ ગુજરાતીમાં સંભળાશે (ફોનમાં Google ગુજરાતી અવાજ હોવો જોઈએ). 📖 "વર્ગખંડમાં કેવી રીતે કરવો" વિભાગમાં સાચા સાધનોથી પ્રયોગ કરવાની રીત છે.</p></div></main>');
}

/* ---------- standard ---------- */
function stdPage(s) {
  s = +s; var chs = LAB.data[s];
  var tabs = [6, 7, 8].map(function (x) { return '<a href="#/s/' + x + '" class="' + (x === s ? 'on' : '') + '">' + STD_EM[x] + ' ધોરણ ' + x + '</a>'; }).join('');
  var chips = chs.map(function (c) { return '<a href="#ch' + c.ch + '" data-jump="ch' + c.ch + '">' + c.ic + ' પ્ર. ' + c.ch + '</a>'; }).join('');
  var body = chs.map(function (c) {
    return '<section class="chap" id="ch' + c.ch + '"><h3><span class="no">પ્રકરણ ' + c.ch + '</span>' + c.ic + ' ' + esc(c.t) + '</h3><div class="acts">' +
      c.acts.map(function (a) {
        var d = get('done:' + a.id);
        return '<a class="act" href="#/a/' + a.id + '"><span class="ai">' + (a.ic || '🧪') + '</span><span><span class="an">પ્રવૃત્તિ ' + a.n + (a.k ? ' · ' + esc(a.k) : '') + '</span><br><span class="at">' + esc(a.t) + '</span></span>' + (d ? '<span class="ok">' + '⭐'.repeat(d) + '</span>' : '') + '</a>';
      }).join('') + '</div></section>';
  }).join('');
  page('<section class="ahead"><div class="wrap"><div class="crumb"><a href="#/">🏠 હોમ</a> › ' + STD_NAME[s] + '</div><h1>' + STD_EM[s] + ' ધોરણ ' + s + ' – વિજ્ઞાન પ્રયોગો</h1><span class="kind">દ્વિતીય સત્ર · ' + chs.length + ' પ્રકરણ</span></div></section>' +
    '<main class="wrap" style="margin-top:-18px"><div class="stdtabs">' + tabs + '</div><div class="chips">' + chips + '</div>' + body + '</main>');
  app.querySelectorAll('[data-jump]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var t = document.getElementById(a.getAttribute('data-jump')); if (t) window.scrollTo({top: t.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth'}); }; });
}

/* ---------- activity ---------- */
var STAGES = ['હેતુ', 'સાધનો', 'પ્રયોગ', 'અવલોકન', 'પરિણામ'];
function actPage(id, tab) {
  var a = findAct(id); if (!a) { location.hash = '#/'; return; }
  var acts = LAB.data[a.std].reduce(function (r, c) { return r.concat(c.acts); }, []);
  var i = acts.indexOf(a), prev = acts[i - 1], next = acts[i + 1];
  page('<section class="ahead"><div class="wrap"><div class="crumb"><a href="#/">🏠 હોમ</a> › <a href="#/s/' + a.std + '">' + STD_NAME[a.std] + '</a> › પ્રકરણ ' + a.ch + ' : ' + esc(a.chT) + '</div>' +
    '<h1>' + (a.ic || '🧪') + ' પ્રવૃત્તિ ' + a.n + ' : ' + esc(a.t) + '</h1>' + (a.k ? '<span class="kind">' + esc(a.k) + '</span>' : '') + '</div></section>' +
    '<main class="wrap"><div class="tabs noprint"><a href="#/a/' + id + '" class="' + (tab ? '' : 'on') + '">🧪 ડિજિટલ પ્રયોગ</a><a href="#/a/' + id + '/g" class="' + (tab === 'g' ? 'on' : '') + '">📖 વર્ગખંડમાં કેવી રીતે કરવો</a>' +
    '<a href="' + PDF_BASE + a.id + '.pdf" download>⬇️ PDF</a></div><div id="body"></div>' +
    '<div class="nav noprint">' + (prev ? '<a class="btn ghost" href="#/a/' + prev.id + '">◀ ' + prev.n + '</a>' : '<span></span>') + '<a class="btn ghost" href="#/s/' + a.std + '#ch' + a.ch + '">☰ બધા પ્રયોગ</a>' + (next ? '<a class="btn ghost" href="#/a/' + next.id + '">' + next.n + ' ▶</a>' : '<span></span>') + '</div></main>');
  if (tab === 'g') guide(a, $('#body')); else new Player(a, $('#body'));
}

function guide(a, box) {
  var mats = (a.mat || []).map(function (m) { var s = splitMat(m); return '<span>' + s[0] + ' ' + esc(s[1]) + '</span>'; }).join('');
  var stepsTxt = (a.st || []).map(function (s) { return s[0]; });
  var tab = a.tab ? tableHTML(a.tab.h, a.tab.r.map(function (r) { return r.map(function () { return '&nbsp;'; }); })) : '';
  box.innerHTML = '<div class="panel guide"><h2>📖 વર્ગખંડમાં / ઘરે પ્રયોગ કેવી રીતે કરવો ' + sayBtn(a.aim + '. ' + stepsTxt.join('. ')) + '</h2>' +
    '<div class="aim"><b>🎯 હેતુ :</b> ' + esc(a.aim) + '</div>' +
    '<h3>🧰 જરૂરી સાધનો</h3><div class="mats">' + mats + '</div>' +
    '<h3>👣 પ્રયોગની રીત</h3><ol>' + stepsTxt.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
    (a.how ? '<p style="margin-top:8px">' + esc(a.how) + '</p>' : '') +
    (tab ? '<h3>📋 અવલોકન કોષ્ટક (તમારી નોટબુકમાં બનાવો)</h3><div class="tblw">' + tab + '</div>' : '') +
    '<h3>✅ તારણ</h3><p>' + esc(a.res) + '</p>' +
    ((a.safe || []).length ? '<div class="safe"><b>⚠️ સાવચેતી</b><ul>' + a.safe.map(function (s) { return '<li>• ' + esc(s) + '</li>'; }).join('') + '</ul></div>' : '') +
    (a.think ? '<div class="think"><b>🤔 વિચારો :</b> ' + esc(a.think) + '</div>' : '') +
    '<div class="dl"><a class="btn y" href="' + PDF_BASE + a.id + '.pdf" download>⬇️ આ પ્રયોગની PDF ડાઉનલોડ કરો</a><a class="btn" href="#/a/' + a.id + '">🧪 ડિજિટલ પ્રયોગ કરો</a></div></div>';
}
function tableHTML(h, rows) {
  return '<table class="tbl"><tr>' + h.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr>' +
    rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + (x === '&nbsp;' ? x : esc(x)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
}
LAB.tableHTML = tableHTML;

/* ---------- player ---------- */
var WRONG = ['પગલાં વાંચ્યા વગર બધું એકસાથે ભેળવી દો.', 'અવલોકન કર્યા વગર સીધો જવાબ લખી દો.', 'સાધનો ત્યાં જ મૂકીને પ્રયોગ અધૂરો છોડી દો.', 'મિત્રનું અવલોકન જોઈને નકલ કરી લો.'];
function Player(a, box) { this.a = a; this.box = box; this.stage = 0; this.miss = 0; this.rec = null; this.pred = null; this.render(); }
Player.prototype.frame = function (title, inner) {
  var self = this;
  var prog = STAGES.map(function (s, i) { return '<span class="' + (i < self.stage ? 'done' : i === self.stage ? 'on' : '') + '"></span>'; }).join('');
  var lab = STAGES.map(function (s, i) { return '<span style="' + (i === self.stage ? 'color:var(--navy);font-weight:800' : '') + '">' + s + '</span>'; }).join('');
  this.box.innerHTML = '<div class="prog">' + prog + '</div><div class="plab">' + lab + '</div><div class="panel"><h2>' + title + '</h2>' + inner + '</div>';
  return this.box.querySelector('.panel');
};
Player.prototype.go = function (n) { this.stage = n; stopSpeak(); this.render(); window.scrollTo({top: this.box.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth'}); };
Player.prototype.render = function () { [this.sAim, this.sMat, this.sDo, this.sObs, this.sRes][this.stage].call(this); };

Player.prototype.sAim = function () {
  var a = this.a, self = this;
  var pre = a.pre ? '<p class="ask">🤔 અનુમાન કરો : ' + esc(a.pre.q) + '</p><div class="opts" id="pre">' + a.pre.o.map(function (o, i) { return '<button class="opt" data-i="' + i + '"><span class="l">' + 'અબકડ'[i] + '</span><span>' + esc(o) + '</span></button>'; }).join('') + '</div><p class="hint">અનુમાનમાં સાચું-ખોટું નથી; પ્રયોગ પછી સરખાવીશું.</p>' : '';
  var p = this.frame('🎯 પ્રયોગનો હેતુ ' + sayBtn(a.aim + (a.pre ? '. અનુમાન કરો. ' + a.pre.q : '')), '<div class="aim lead">' + esc(a.aim) + '</div>' + (a.intro ? '<p>' + esc(a.intro) + '</p>' : '') + pre +
    '<div class="nav"><span></span><button class="btn y" id="nx"' + (a.pre ? ' disabled' : '') + '>આગળ : સાધનો ભેગાં કરો ▶</button></div>');
  speak(a.aim + (a.pre ? '. અનુમાન કરો. ' + a.pre.q : ''));
  if (a.pre) p.querySelectorAll('#pre .opt').forEach(function (b) { b.onclick = function () { p.querySelectorAll('#pre .opt').forEach(function (x) { x.classList.remove('pick'); }); b.classList.add('pick'); self.pred = +b.dataset.i; $('#nx').disabled = false; beep('tick'); }; });
  $('#nx').onclick = function () { self.go(1); };
};

Player.prototype.sMat = function () {
  var a = this.a, self = this, need = (a.mat || []).length, got = 0;
  var items = shuffle((a.mat || []).map(function (m) { return [m, 1]; }).concat((a.bad || []).map(function (m) { return [m, 0]; })));
  var p = this.frame('🧰 સાધનો ભેગાં કરો ' + sayBtn('આ પ્રયોગ માટે જરૂરી સાધનો પસંદ કરો. ખોટું સાધન લેશો તો તે પાછું જશે.'),
    '<p>આ પ્રયોગ માટે <b>જરૂરી સાધનો</b> પર ટચ કરો. <span class="count" id="cnt">0 / ' + need + '</span></p><div class="shelf">' +
    items.map(function (it, i) { var s = splitMat(it[0]); return '<button class="item" data-k="' + it[1] + '" data-i="' + i + '"><span class="e">' + s[0] + '</span>' + esc(s[1]) + '</button>'; }).join('') +
    '</div><div class="tray" id="tray"><span class="t0">🧺 તમારી ટ્રે : અહીં સાધનો આવશે</span></div><div class="nav"><button class="btn ghost" id="bk">◀ પાછળ</button><button class="btn y" id="nx" disabled>આગળ : પ્રયોગ કરો ▶</button></div>');
  speak('આ પ્રયોગ માટે જરૂરી સાધનો પસંદ કરો.');
  p.querySelectorAll('.item').forEach(function (b) {
    b.onclick = function () {
      if (b.classList.contains('got')) return;
      var s = splitMat(items[+b.dataset.i][0]);
      if (b.dataset.k === '1') {
        b.classList.add('got'); got++; beep('ok');
        var tr = $('#tray'); var t0 = tr.querySelector('.t0'); if (t0) t0.remove();
        tr.appendChild(el('<span>' + s[0] + ' ' + esc(s[1]) + '</span>'));
        $('#cnt').textContent = got + ' / ' + need;
        if (got === need) { $('#nx').disabled = false; toast('શાબાશ! બધાં સાધનો તૈયાર છે.'); speak('શાબાશ! બધાં સાધનો તૈયાર છે.'); }
      } else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); self.miss++; beep('no'); toast(s[1] + ' આ પ્રયોગમાં જરૂરી નથી.'); }
    };
  });
  if (!need) $('#nx').disabled = false;
  $('#bk').onclick = function () { self.go(0); };
  $('#nx').onclick = function () { self.go(2); };
};

var FX = {
  pour: ['a-pour', '💧', 'fall'], heat: ['a-pulse', '♨️', 'rise'], fire: ['a-pulse', '🔥', 'rise'], cool: ['a-shake', '❄️', 'fall'], wait: ['a-fade', '⏳', 'twinkle'],
  shake: ['a-shake', '✨', 'twinkle'], mix: ['a-shake', '🌀', 'twinkle'], grow: ['a-grow', '🌱', 'rise'], spin: ['a-spin', '💫', 'twinkle'], drop: ['a-drop', '💧', 'fall'],
  blow: ['a-tilt', '💨', 'wind'], light: ['a-pulse', '✨', 'twinkle'], sun: ['a-pulse', '☀️', 'twinkle'], look: ['a-pulse', '👀', 'twinkle'], touch: ['a-pulse', '👆', 'twinkle'],
  write: ['a-tilt', '✏️', 'twinkle'], measure: ['a-pulse', '📏', 'twinkle'], move: ['a-move', '💨', 'wind'], cut: ['a-shake', '✂️', 'twinkle'], dry: ['a-fade', '☀️', 'rise'],
  spark: ['a-pulse', '⚡', 'twinkle'], sound: ['a-shake', '🎵', 'rise'], bubble: ['a-pulse', '🫧', 'rise'], tilt: ['a-tilt', '✨', 'twinkle'], none: ['a-grow', '✨', 'twinkle']
};
function playStage(stage, ic, fx, cap) {
  var f = FX[fx] || FX.none;
  var chars = Array.from(ic || '🧪').filter(function (c) { return c.trim() && c !== '\uFE0F' && c !== '\u200D'; });
  /* keep ZWJ sequences together */
  var seg = (window.Intl && Intl.Segmenter) ? Array.from(new Intl.Segmenter('en', {granularity: 'grapheme'}).segment(ic || '🧪')).map(function (s) { return s.segment; }).filter(function (s) { return s.trim(); }) : chars;
  stage.innerHTML = '<div class="bench"></div><div class="cap">' + esc(cap || '') + '</div><div class="ems">' + seg.map(function (c, i) { return '<span class="' + (i === 0 ? f[0] : '') + '">' + c + '</span>'; }).join('') + '</div><div class="fx"></div>';
  var fxb = stage.querySelector('.fx');
  for (var k = 0; k < 9; k++) {
    var p = document.createElement('span'); p.className = 'p ' + f[2]; p.textContent = f[1];
    p.style.left = (20 + Math.random() * 60) + '%'; p.style.top = (f[2] === 'fall' ? 10 + Math.random() * 20 : f[2] === 'rise' ? 45 + Math.random() * 20 : 15 + Math.random() * 55) + '%';
    p.style.animationDelay = (Math.random() * 0.9) + 's'; fxb.appendChild(p);
  }
}
LAB.playStage = playStage;

Player.prototype.sDo = function () {
  var a = this.a, self = this, steps = a.st || [], k = 0;
  var p = this.frame('🧪 પ્રયોગ કરો', '<div class="stage" id="stg"></div><div id="ask"></div><div class="done-list" id="dl"></div><div id="simbox"></div>' +
    '<div class="nav"><button class="btn ghost" id="bk">◀ પાછળ</button><button class="btn y" id="nx" disabled>આગળ : અવલોકન ▶</button></div>');
  var stg = $('#stg');
  playStage(stg, (a.mat || []).slice(0, 4).map(function (m) { return splitMat(m)[0]; }).join(''), 'none', 'બધાં સાધનો ટેબલ પર તૈયાર છે');
  function ask() {
    var box = $('#ask');
    if (k >= steps.length) { box.innerHTML = ''; afterSteps(); return; }
    var right = steps[k][0];
    var pool = steps.slice(k + 1).map(function (s) { return s[0]; });
    pool = shuffle(pool).slice(0, 2);
    var w = shuffle(WRONG); while (pool.length < 2) pool.push(w.pop());
    var opts = shuffle([right].concat(pool));
    box.innerHTML = '<p class="ask">પગલું ' + (k + 1) + ' / ' + steps.length + ' : હવે શું કરશો?</p><div class="opts">' +
      opts.map(function (o, i) { return '<button class="opt" data-r="' + (o === right ? 1 : 0) + '"><span class="l">' + 'અબક'[i] + '</span><span>' + esc(o) + '</span></button>'; }).join('') + '</div>';
    box.querySelectorAll('.opt').forEach(function (b) {
      b.onclick = function () {
        if (b.dataset.r === '1') {
          b.classList.add('right'); beep('ok');
          var s = steps[k]; playStage(stg, s[1], s[2], 'પગલું ' + (k + 1) + ' : ' + (s[3] || ''));
          speak(s[0]);
          $('#dl').appendChild(el('<div><b>' + (k + 1) + '</b><span>' + esc(s[0]) + (s[3] ? ' <i style="color:var(--green)">→ ' + esc(s[3]) + '</i>' : '') + '</span></div>'));
          k++; box.querySelectorAll('.opt').forEach(function (x) { x.disabled = true; });
          setTimeout(ask, 1100);
        } else { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); self.miss++; beep('no'); toast('વિચારો... પ્રયોગમાં આ પગલું હમણાં નહીં આવે.'); }
      };
    });
  }
  function afterSteps() {
    if (a.sim && SIM[a.sim.t]) {
      var sb = $('#simbox');
      sb.innerHTML = '<p class="ask">🖐️ હવે જાતે કરો : ' + esc(a.sim.q || 'નીચેના સાધનથી પ્રયોગ કરો.') + ' ' + sayBtn(a.sim.q || '') + '</p><div class="sim" id="sim"></div>';
      speak(a.sim.q || '');
      try {
        SIM[a.sim.t]($('#sim'), a.sim, LAB._simApi = {
          done: function (rec) { self.rec = rec || self.rec; $('#nx').disabled = false; beep('win'); toast('પ્રયોગ પૂરો! હવે અવલોકન પર જાઓ.'); },
          miss: function () { self.miss++; }, toast: toast, speak: speak, beep: beep
        });
      } catch (e) { console.error(e); $('#nx').disabled = false; }
      sb.scrollIntoView({behavior: 'smooth', block: 'start'});
    } else { $('#nx').disabled = false; toast('બધાં પગલાં પૂરાં!'); }
  }
  ask();
  $('#bk').onclick = function () { self.go(1); };
  $('#nx').onclick = function () { self.go(3); };
};

Player.prototype.sObs = function () {
  var a = this.a, self = this, qs = a.obs || [], k = 0;
  var p = this.frame('👀 અવલોકન અને સમજ', '<div id="oq"></div><div class="nav"><button class="btn ghost" id="bk">◀ પાછળ</button><button class="btn y" id="nx" disabled>પરિણામ જુઓ ▶</button></div>');
  function show() {
    var box = $('#oq');
    if (k >= qs.length) { box.innerHTML = '<p class="lead">✅ બધા પ્રશ્નો પૂરા થયા! હવે તમારું પરિણામ જુઓ.</p>'; $('#nx').disabled = false; return; }
    var q = qs[k];
    var order = shuffle(q.o.map(function (o, i) { return i; }));
    box.innerHTML = '<p class="ask">પ્રશ્ન ' + (k + 1) + ' / ' + qs.length + ' : ' + esc(q.q) + ' ' + sayBtn(q.q) + '</p><div class="opts">' +
      order.map(function (i, j) { return '<button class="opt" data-i="' + i + '"><span class="l">' + 'અબકડ'[j] + '</span><span>' + esc(q.o[i]) + '</span></button>'; }).join('') + '</div><div class="fb" id="fb"></div>';
    speak(q.q);
    box.querySelectorAll('.opt').forEach(function (b) {
      b.onclick = function () {
        var fb = $('#fb');
        if (+b.dataset.i === q.a) {
          b.classList.add('right'); beep('ok'); box.querySelectorAll('.opt').forEach(function (x) { x.disabled = true; });
          fb.className = 'fb ok'; fb.innerHTML = '✔ સાચું! ' + esc(q.w || '') + '<div style="margin-top:8px"><button class="btn g" id="nq">' + (k + 1 < qs.length ? 'આગળનો પ્રશ્ન ▶' : 'પૂરું ✔') + '</button></div>';
          if (q.w) speak('સાચું! ' + q.w);
          $('#nq').onclick = function () { k++; show(); };
        } else { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); b.disabled = true; self.miss++; beep('no'); fb.className = 'fb no'; fb.textContent = '✘ ફરી વિચારો. પ્રયોગમાં તમે શું જોયું હતું?'; }
      };
    });
  }
  show();
  $('#bk').onclick = function () { self.go(2); };
  $('#nx').onclick = function () { self.go(4); };
};

function askName(cb) {
  var n = get('name', ''); if (n) { cb(n); return; }
  var m = $('#modal'); m.classList.add('show');
  var i = $('#nm'); i.value = ''; setTimeout(function () { i.focus(); }, 50);
  $('#nmok').onclick = function () { var v = i.value.trim() || 'વિદ્યાર્થી'; set('name', v); m.classList.remove('show'); cb(v); };
  $('#nmskip').onclick = function () { m.classList.remove('show'); cb('વિદ્યાર્થી'); };
}
Player.prototype.sRes = function () {
  var a = this.a, self = this;
  var st = this.miss <= 1 ? 3 : this.miss <= 4 ? 2 : 1;
  var prev = get('done:' + a.id, 0); if (st > prev) set('done:' + a.id, st);
  askName(function (name) {
    var d = new Date(), ds = d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
    var pred = (a.pre && self.pred != null) ? '<div class="rrow"><b>🤔 મારું અનુમાન</b><span>' + esc(a.pre.o[self.pred]) + (a.pre.a != null ? (self.pred === a.pre.a ? ' <span style="color:var(--green)">✔ સાચું પડ્યું!</span>' : ' <span style="color:var(--red)">✘ પ્રયોગે કંઈક જુદું બતાવ્યું</span>') : '') + '</span></div>' : '';
    var rec = self.rec, recH = '';
    if (rec && rec.head && rec.rows && rec.rows.length) recH = '<div class="rrow" style="grid-template-columns:1fr"><b>📋 મારાં અવલોકનો</b><div class="tblw">' + tableHTML(rec.head, rec.rows) + '</div></div>';
    if (rec && rec.note) recH += '<div class="rrow"><b>📝 નોંધ</b><span>' + esc(rec.note) + '</span></div>';
    if (!recH && a.tab) recH = '<div class="rrow" style="grid-template-columns:1fr"><b>📋 અવલોકન કોષ્ટક</b><div class="tblw">' + tableHTML(a.tab.h, a.tab.r) + '</div></div>';
    var p = self.frame('🏆 પ્રયોગનું પરિણામ', '<div class="result" id="rescard"><div class="rh"><span class="medal">' + (st === 3 ? '🥇' : st === 2 ? '🥈' : '🥉') + '</span><div><h3>' + esc(name) + ' એ પ્રયોગ પૂરો કર્યો!</h3>' +
      '<div class="stars">' + stars(st) + '</div><div class="hint">' + STD_NAME[a.std] + ' · પ્રવૃત્તિ ' + a.n + ' : ' + esc(a.t) + ' · ' + ds + '</div></div></div>' +
      '<div class="rrow"><b>🎯 હેતુ</b><span>' + esc(a.aim) + '</span></div>' + pred + recH +
      '<div class="concl">✅ <b>તારણ :</b> ' + esc(a.res) + ' ' + sayBtn('તારણ. ' + a.res) + '</div>' +
      (a.think ? '<div class="think">🤔 <b>વિચારો :</b> ' + esc(a.think) + '</div>' : '') +
      '<div class="sign">ડિજિટલ વિજ્ઞાન પ્રયોગશાળા · Created By : સંજય કતબા</div></div>' +
      '<div class="dl noprint"><a class="btn y" href="' + PDF_BASE + a.id + '.pdf" download>⬇️ પ્રયોગની PDF</a><button class="btn" id="pr">🖨️ મારું પરિણામ (PDF/છાપો)</button><button class="btn ghost" id="again">🔁 ફરી કરો</button>' +
      '<button class="btn ghost" id="nmch">✏️ નામ બદલો</button></div>');
    confetti(); beep('win'); speak(name + ', શાબાશ! તમે પ્રયોગ પૂરો કર્યો. તારણ. ' + a.res);
    $('#pr').onclick = function () { window.print(); };
    $('#again').onclick = function () { self.stage = 0; self.miss = 0; self.rec = null; self.pred = null; self.render(); };
    $('#nmch').onclick = function () { set('name', ''); self.render(); };
  });
};

/* ---------- router ---------- */
function route() {
  stopSpeak();
  var raw = location.hash.replace(/^#\/?/, ''), anchor = null;
  var hp = raw.indexOf('#'); if (hp >= 0) { anchor = raw.slice(hp + 1); raw = raw.slice(0, hp); }
  var h = raw.split('/');
  if (h[0] === 's' && LAB.data[h[1]]) { stdPage(h[1]); if (anchor) setTimeout(function () { var t = document.getElementById(anchor); if (t) window.scrollTo({top: t.getBoundingClientRect().top + scrollY - 70}); }, 60); }
  else if (h[0] === 'a' && h[1]) actPage(h[1], h[2]);
  else home();
}
document.addEventListener('DOMContentLoaded', function () {
  app = $('#app');
  document.body.insertAdjacentHTML('beforeend', '<div class="toast" id="toast"></div><div class="modal" id="modal"><div class="box"><h3>👋 તમારું નામ લખો</h3><p class="hint">પરિણામ-પત્ર પર તમારું નામ આવશે.</p><input id="nm" maxlength="40" placeholder="દા.ત. આરવ પટેલ"><div class="nav"><button class="btn ghost" id="nmskip">પછી</button><button class="btn y" id="nmok">સાચવો ✔</button></div></div></div>');
  window.addEventListener('hashchange', route); route();
});
})();
