"use strict";
const $ = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const main = $("#main"),
  pop = $("#pop");

// Lấy dữ liệu từ words.js và chuẩn hóa dấu ba chấm để hiển thị.
const words = deck.map(([h, p, v, l], id) => ({
  id,
  h: h.replace(/\.{2,}/g, "…"),
  p: p.replace(/\.{2,}/g, "…"),
  v: v.replace(/\.{2,}/g, "…"),
  l,
}));
const ids = words.map((w) => w.id),
  alts = { 309: 654, 382: 655, 618: 656 };
const modes = ["Thẻ ghi nhớ", "Luyện đọc", "Luyện nghe", "Luyện viết", "Gõ Pinyin"];
const desc = [
  "Lật thẻ, nhớ từ",
  "Đọc chữ, chọn nghĩa",
  "Nghe và chọn từ",
  "Viết theo thứ tự nét",
  "Gõ phiên âm của từ",
];
const glyph = ["layers", "book-open", "headphones", "pencil-line", "keyboard"];
const nav = [
  ["house", "Trang chủ"],
  ["book-open", "Kho từ vựng"],
  ["rotate-ccw", "Ôn tập"],
  ["chart-no-axes-column", "Tiến độ"],
];
const icon = (n, size = 20, extra = "") =>
  '<svg aria-hidden="true" width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" ' +
  extra +
  ">" +
  icons[n] +
  "</svg>";
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const cn = (s, cl = "") => '<span lang="zh-CN" class="han ' + cl + '">' + s + "</span>";
const act = (a, content, cl = "", title = "", extra = "") =>
  '<button type="button" class="' +
  cl +
  '" data-a="' +
  a +
  '" ' +
  (title ? 'title="' + title + '" aria-label="' + title + '" ' : "") +
  extra +
  ">" +
  content +
  "</button>";
const playIcon = icon("play", 18, 'style="fill:currentColor;stroke-width:2.5"');
const select = (k, opts, v, aria, cl = "") =>
  '<label class="select ' +
  cl +
  '">' +
  (cl === "level" ? icon("layers", 17) : "") +
  '<select aria-label="' +
  aria +
  '" data-select="' +
  k +
  '">' +
  opts
    .map(([id, n]) => '<option value="' + id + '" ' + (v == id ? "selected" : "") + ">" + n + "</option>")
    .join("") +
  "</select>" +
  icon("chevron-down", 16) +
  "</label>";
const levels = [
  [0, "Tất cả cấp độ"],
  [1, "HSK 1"],
  [2, "HSK 2"],
  [3, "HSK 3"],
];

// Lưu mục tiêu, lịch ôn, bài đang học và danh sách từ đã lưu trên trình duyệt.
const key = "hanziGo.progress.v1",
  day = () => {
    let n = new Date();
    return Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 86400000);
  };
const fresh = () => ({
  displayName: "",
  goal: 10,
  level: 0,
  items: {},
  stars: [],
  days: {},
  voice: "auto",
  paused: null,
  reverse: false,
});
let state = fresh(),
  volatile = false;
try {
  Object.assign(state, JSON.parse(localStorage.getItem(key) || "{}"));
} catch {
  volatile = true;
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    volatile = true;
  }
}
const info = (i) => state.items[i] || { seen: 0, run: 0, errors: 0, skills: [], due: 0 };
const learned = (i) => info(i).seen > 0,
  due = (i) => learned(i) && info(i).due <= day(),
  weak = (i) => learned(i) && info(i).run === 0,
  star = (i) => state.stars.includes(i);
const mastered = (i) => info(i).run >= 3 && [1, 2, 3].every((m) => info(i).skills.includes(m));
const countToday = () => state.days[day()]?.length || 0;
function streak() {
  let d = day(),
    n = 0;
  if (!state.days[d]?.length) d--;
  while (state.days[d--]?.length) n++;
  return n;
}

// Ghi kết quả một lượt. Mỗi mục từ chỉ tính một lần vào chỉ tiêu trong ngày.
function record(i, ok, mode) {
  const d = day(),
    o = info(i);
  o.seen++;
  o.run = ok ? o.run + 1 : 0;
  if (!ok) o.errors++;
  if (ok && !o.skills.includes(mode)) o.skills.push(mode);
  o.due = d + [0, 1, 3, 7, 14, 30, 60][Math.min(o.run, 6)];
  o.last = d;
  state.items[i] = o;
  const today = (state.days[d] ??= []);
  if (!today.includes(i)) today.push(i);
  save();
  header();
}
const shuffle = (arr) => {
  let a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const percent = (n, d) => Math.round((100 * n) / (d || 1));
const bar = (a, b) =>
  '<div class="bar"><div style="width:' + Math.min(100, (100 * a) / (b || 1)) + '%"></div></div>';
const levelTag = (l) => '<span class="tag l' + l + '">HSK ' + l + "</span>";
const closeBtn = act("close", icon("x"), "plain round", "Đóng");
const savedBtn = (i) =>
  act(
    "star:" + i,
    icon("bookmark", 22, star(i) ? 'fill="currentColor"' : ""),
    "plain round mark " + (star(i) ? "on" : ""),
    star(i) ? "Bỏ lưu từ" : "Lưu từ",
    'aria-pressed="' + star(i) + '"',
  );
const speaker = (i, cl = "") =>
  act("sound:" + i, icon("volume-2", 21), "round listen " + cl, "Nghe phát âm");
const slow = (i) => act("slow:" + i, icon("turtle", 19) + "Nghe chậm", "link sub");
let page = 0,
  session = null,
  lib = { level: 0, status: "all", search: "", pg: 0 },
  chosen = null,
  toastId,
  writer,
  inkVersion = 0;

// Phát âm bằng giọng Quan thoại có sẵn hoặc bản thu từng âm tiết trong audio/.
let track = null,
  voices = [],
  audioTick = 0;
if ("speechSynthesis" in window) {
  const init = () =>
    (voices = speechSynthesis.getVoices().filter((v) => /^zh[-_](CN|Hans)|^cmn|^zh$/i.test(v.lang)));
  init();
  speechSynthesis.addEventListener?.("voiceschanged", init);
}
function quiet() {
  audioTick++;
  if (track) {
    track.pause();
    track = null;
  }
  if (window.speechSynthesis?.speaking) speechSynthesis.cancel();
  all(".sounding").forEach((e) => e.classList.remove("sounding"));
}
function speak(i, slow = false, el, alt = false) {
  quiet();
  const tick = audioTick,
    w = words[i];
  if (!w) return;
  const end = () => {
    if (tick === audioTick) el?.classList.remove("sounding");
  };
  el?.classList.add("sounding");
  function clip() {
    if (tick !== audioTick) return;
    const a = (track = new Audio("./audio/" + (alt ? alts[i] : i) + ".mp3"));
    a.playbackRate = slow ? 0.76 : 1;
    a.onended = end;
    a.play().catch(() => {
      if (tick === audioTick) {
        end();
        toast("Chạm vào loa để phát lại. Kiểm tra mạng nếu âm thanh chưa tải được.");
      }
    });
  }
  if (
    slow ||
    alt ||
    state.voice === "clip" ||
    !voices.length ||
    w.h.length === 1 ||
    /…|行|教|长|乐|觉|着|还/.test(w.h)
  ) {
    clip();
    return;
  }
  const u = new SpeechSynthesisUtterance(w.h);
  u.lang = "zh-CN";
  u.voice = voices.find((v) => v.localService) || voices[0];
  u.rate = 0.91;
  u.onend = end;
  u.onerror = clip;
  try {
    speechSynthesis.speak(u);
  } catch {
    clip();
  }
}
function toast(s) {
  clearTimeout(toastId);
  let e = $("#toast");
  e.textContent = s;
  e.classList.add("show");
  toastId = setTimeout(() => e.classList.remove("show"), 2800);
}
function dialog(s) {
  pop.innerHTML = s;
  if (!pop.open) pop.showModal();
}
function close() {
  quiet();
  pop.close();
  pop.innerHTML = "";
}
pop.addEventListener("cancel", quiet);
pop.addEventListener("click", (e) => {
  if (e.target === pop) {
    let box = pop.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
      close();
  }
});

// Dựng thanh điều hướng dùng chung cho máy tính và điện thoại.
function header() {
  $("#top").innerHTML =
    '<div class="shell head">' +
    act(
      "page:0",
      '<img src="./brand.svg" width="41" height="41" alt=""><span>Hanzi<b>Go</b></span>',
      "logo",
      "HanziGo · Trang chủ",
    ) +
    "<nav>" +
    nav
      .map(([g, n], k) =>
        act(
          "page:" + k,
          icon(g, 19) + n,
          "navlink " + (!session && k === page ? "current" : ""),
          "",
          !session && k === page ? 'aria-current="page"' : "",
        ),
      )
      .join("") +
    "</nav>" +
    '<div class="user">' +
    act(
      "page:3",
      '<svg viewBox="0 0 24 28" width="22" height="25" aria-hidden="true"><path fill="#ff882d" d="M12 27C5 27 .4 21 2 14c.5-2.5 2.4-5.2 4.5-6.6C6.1 11 8 11 8 11c3.4-3 4.3-6.6 3.7-10.4C18 3.2 19.5 10 19 12.2c1-.1 2.1-1.5 2.4-2.3C25 20 20 27 12 27Z"/><path fill="#ffce52" d="M12 26c-4 .1-6-4-4.3-7.1.5-1.1 1.7-2.4 2.3-3.2.2 1.6.8 2.1 1.2 2.2 1.4-2 2-3.8 2-5.5 6.6 6.6 5 13.5-1.2 13.6Z"/></svg>' +
        streak() +
        " ngày",
      "streak",
      "Chuỗi ngày học",
    ) +
    "<i></i>" +
    act(
      "settings",
      state.displayName
        ? esc(Array.from(state.displayName)[0].toLocaleUpperCase("vi-VN"))
        : icon("user-round", 21),
      "avatar",
      "Cài đặt học tập",
    ) +
    "</div></div>";
}
function navigate(n, reset = true) {
  quiet();
  stopInk();
  if (pop.open) close();
  session = null;
  page = n;
  if (n === 1 && reset) lib = { level: state.level, status: "all", search: "", pg: 0 };
  header();
  draw();
  window.scrollTo(0, 0);
}
function draw() {
  [home, library, review, progress][page]();
  if (volatile && !session)
    main.insertAdjacentHTML(
      "beforeend",
      '<p class="center">Trình duyệt đang chặn lưu dữ liệu. Tiến độ chỉ giữ trong lần mở này.</p>',
    );
}
function rows() {
  return [1, 2, 3]
    .map((l) => {
      const pool = ids.filter((i) => words[i].l === l),
        n = pool.filter(learned).length;
      return act(
        "level:" + l,
        levelTag(l) + bar(n, pool.length) + "<span><b>" + n + "</b> / " + pool.length + " từ</span>",
        "levelrow",
        "Mở kho từ HSK " + l,
      );
    })
    .join("");
}
function home() {
  const left = Math.max(state.goal - countToday(), 0),
    p = state.paused?.level === state.level ? state.paused : null;
  const word = words[(123 + day() - Math.floor(Date.UTC(2026, 11, 28) / 86400000) + 654 * 1000) % 654];
  const sub = p
    ? modes[p.mode] + " · Từ " + (p.pos + 1) + " / " + p.list.length
    : left
      ? "Cùng học " + left + " từ vựng hôm nay nhé!"
      : "Bạn đã đạt mục tiêu hôm nay rồi!";
  main.innerHTML =
    '<section class="hero"><div><h1>Chào ' +
    esc(state.displayName || "bạn") +
    '!<svg width="35" height="40" viewBox="0 0 35 40" fill="none" aria-hidden="true"><path d="m5 14 3-10M14 20 27 10M17 29l12 1" stroke="#f8ac33" stroke-width="5" stroke-linecap="round"/></svg></h1><p>' +
    sub +
    "</p>" +
    act("go", playIcon + (p ? "Tiếp tục học" : "Bắt đầu học"), "primary start") +
    "</div></section>" +
    '<section class="practice"><div class="sectitle"><h2>Luyện tập</h2>' +
    select("level", levels, state.level, "Cấp độ luyện tập", "level") +
    '</div><div class="methods">' +
    modes
      .slice(0, 4)
      .map((n, k) =>
        act(
          "mode:" + k,
          '<img src="./m' + k + '.webp" alt=""><strong>' + n + "</strong><span>" + desc[k] + "</span>",
          "method m" + k,
        ),
      )
      .join("") +
    "</div></section>" +
    '<div class="homegrid"><section class="panel"><div class="sectitle"><h2>Tiến độ học tập</h2>' +
    act("page:3", "Xem chi tiết", "link") +
    '</div><div class="rows">' +
    rows() +
    "</div></section>" +
    '<section class="panel daily"><div class="sectitle"><h2>' +
    icon("sun", 23) +
    "Từ của ngày</h2>" +
    savedBtn(word.id) +
    '</div><div class="dword">' +
    act("detail:" + word.id, cn(word.h), "chinabtn") +
    speaker(word.id) +
    '</div><b class="py">' +
    word.p +
    "</b><p>" +
    word.v +
    "</p></section></div>";
}
function title(t, sub, right = "") {
  return '<div class="pagetitle"><div><h1>' + t + "</h1><p>" + sub + "</p></div>" + right + "</div>";
}
const statuses = [
  ["all", "Tất cả từ"],
  ["new", "Chưa học"],
  ["seen", "Đã học"],
  ["master", "Đã thuộc"],
  ["due", "Đến hạn ôn"],
  ["weak", "Cần luyện lại"],
  ["saved", "Đã lưu"],
];
const filters = {
  all: () => true,
  new: (i) => !learned(i),
  seen: learned,
  master: mastered,
  due,
  weak,
  saved: star,
};
function normalize(v) {
  return v
    .toLowerCase()
    .normalize("NFD")
    .replace(/u\u0308/g, "v")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d")
    .replace(/[^a-z0-9\u4e00-\u9fff]/g, "");
}
function filtered() {
  const query = normalize(lib.search);
  return ids.filter((i) => {
    let w = words[i];
    return (
      (!lib.level || lib.level === w.l) &&
      filters[lib.status](i) &&
      (!query ||
        [w.h, w.p, w.v, syllables[i], w.p.replace(/[üǘǚǜǖ]/g, "u")].some((t) =>
          normalize(t).includes(query),
        ))
    );
  });
}

// Kho từ vựng, tìm kiếm và phân trang.
function library() {
  main.innerHTML =
    title(
      "Kho từ vựng",
      "654 mục từ trong tài liệu HSK 1 – 3",
      act("fromList", playIcon + "Học danh sách", "primary", "", 'id="fromList"'),
    ) +
    '<div class="tools"><label class="search">' +
    icon("search") +
    '<input id="find" type="search" aria-label="Tìm từ" placeholder="Tìm chữ Hán, pinyin hoặc nghĩa tiếng Việt" value="' +
    esc(lib.search) +
    '"></label>' +
    select("libLevel", levels, lib.level, "Lọc theo cấp", "level") +
    select("status", statuses, lib.status, "Trạng thái") +
    '</div><div id="results"></div>';
  results();
}
function results() {
  const list = filtered(),
    max = Math.ceil(list.length / 20);
  lib.pg = Math.min(Math.max(0, max - 1), lib.pg);
  $("#fromList").disabled = !list.length;
  $("#results").innerHTML =
    '<div class="meta">' +
    list.length +
    " mục từ</div>" +
    (list.length
      ? '<div class="panel list">' +
        list
          .slice(lib.pg * 20, lib.pg * 20 + 20)
          .map((i) => {
            const w = words[i];
            return (
              '<div class="item">' +
              act(
                "detail:" + i,
                '<div class="wordcell">' +
                  cn(w.h) +
                  '<span class="py">' +
                  w.p +
                  '</span></div><span class="meaning">' +
                  w.v +
                  "</span>" +
                  levelTag(w.l) +
                  (learned(i)
                    ? '<span class="status ' +
                      (weak(i) ? "retry" : "") +
                      '">' +
                      (weak(i) ? "Cần luyện lại" : mastered(i) ? "Đã thuộc" : "Đã học") +
                      "</span>"
                    : '<span class="status">Chưa học</span>'),
                "itemtext",
              ) +
              speaker(i) +
              savedBtn(i) +
              "</div>"
            );
          })
          .join("") +
        '</div><div class="paging">' +
        act("prev", icon("chevron-left"), "square", "Trang trước", lib.pg ? "" : "disabled") +
        "Trang " +
        (lib.pg + 1) +
        " / " +
        max +
        act("next", icon("chevron-right"), "square", "Trang sau", lib.pg + 1 < max ? "" : "disabled") +
        "</div>"
      : '<section class="panel empty">' +
        icon("search", 32) +
        "<h3>Chưa có từ phù hợp</h3>" +
        act("clear", "Xóa bộ lọc", "secondary") +
        "</section>");
}
function detail(i) {
  const w = words[i],
    o = info(i),
    dupes = words.filter((u) => u.id !== i && u.h === w.h);
  dialog(
    '<div class="modalhead">' +
      levelTag(w.l) +
      "<div>" +
      savedBtn(i) +
      closeBtn +
      '</div></div><div class="wordbody"><h2 id="dialogtitle">' +
      cn(w.h) +
      '</h2><p class="py">' +
      w.p +
      "</p><p>" +
      w.v +
      "</p>" +
      sounds(i) +
      "</div>" +
      (o.seen
        ? '<p class="hint">Đã luyện ' +
          o.seen +
          " lần · " +
          (due(i) ? "Đến hạn ôn" : "Ôn sau " + (o.due - day()) + " ngày") +
          "</p>"
        : "") +
      dupes
        .map((v) => act("detail:" + v.id, "HSK " + v.l + " · " + v.p + " · " + v.v, "link alternate"))
        .join("") +
      '<div class="pair">' +
      act("single:3:" + i, icon("pencil-line") + "Tập viết", "secondary") +
      act("single:4:" + i, icon("keyboard") + "Gõ Pinyin", "primary") +
      "</div>",
  );
}
function sounds(i) {
  return (
    '<div class="sounds">' +
    speaker(i) +
    slow(i) +
    (alts[i] ? act("alt:" + i, icon("volume-2", 17) + words[i].p.split("/")[1], "link") : "") +
    "</div>"
  );
}

// Danh sách đến hạn, từ sai, từ đã lưu và bài gõ Pinyin.
function review() {
  const sets = [
    ["due", "clock-3", "Đến hạn ôn", "Ôn lại đúng lịch"],
    ["weak", "rotate-ccw", "Cần luyện lại", "Từ bạn chưa nhớ hoặc làm sai"],
    ["saved", "bookmark", "Đã lưu", "Những từ bạn đánh dấu"],
  ];
  main.innerHTML =
    title("Ôn tập", "Củng cố những từ đã học và luyện lại các từ dễ nhầm.") +
    '<div class="three">' +
    sets
      .map(([key, g, t, sub], k) => {
        const n = ids.filter(filters[key]).length;
        return (
          '<section class="panel set"><div class="bubble m' +
          [0, 3, 2][k] +
          '">' +
          icon(g, 25) +
          "</div><h2>" +
          t +
          "</h2><p>" +
          sub +
          "</p><strong>" +
          n +
          ' từ</strong><div class="pair">' +
          act("list:" + key, "Xem từ", "secondary") +
          act("review:" + key, "Ôn ngay", "primary", "", n ? "" : "disabled") +
          "</div></section>"
        );
      })
      .join("") +
    '</div><section class="panel extra"><div class="bubble m1">' +
    icon("keyboard", 27) +
    "</div><div><h2>Gõ Pinyin</h2><p>Nhìn chữ Hán và nhập phiên âm có thanh điệu.</p></div>" +
    select("level", levels, state.level, "Cấp độ luyện tập", "level") +
    act("mode:4", "Luyện ngay", "primary") +
    "</section>" +
    '<div class="note">' +
    icon("lightbulb", 23) +
    "<div><b>Lịch ôn của bạn</b><p>Từ trả lời sai sẽ quay lại ngay trong mục ôn tập. Sau mỗi lần nhớ đúng liên tiếp, bạn sẽ ôn lại sau 1, 3, 7, 14, 30 rồi 60 ngày.</p></div></div>";
}
function progress() {
  const n = countToday(),
    g = state.goal,
    m = ids.filter(mastered).length,
    total = ids.filter(learned).length;
  const week = Array.from({ length: 7 }, (_, j) => day() - 6 + j),
    high = Math.max(g, ...week.map((d) => state.days[d]?.length || 0));
  main.innerHTML =
    title(
      "Tiến độ học tập",
      "Theo dõi từng bước trên hành trình học 654 mục từ.",
      act("settings", icon("settings", 18) + "Cài đặt", "secondary"),
    ) +
    '<div class="three">' +
    [
      ["book-open", "Đã học", total + " / 654"],
      ["trophy", "Đã thuộc", m + " từ"],
      ["flame", "Chuỗi ngày học", streak() + " ngày"],
    ]
      .map(
        ([g, t, v], i) =>
          '<div class="panel stat"><div class="bubble m' +
          [0, 1, 3][i] +
          '">' +
          icon(g, 25) +
          "</div><div><p>" +
          t +
          "</p><b>" +
          v +
          "</b></div></div>",
      )
      .join("") +
    "</div>" +
    '<div class="homegrid"><section class="panel"><div class="sectitle"><h2>7 ngày gần nhất</h2><span class="meta">Số từ đã luyện</span></div><div class="chart">' +
    week
      .map((d) => {
        let c = state.days[d]?.length || 0,
          date = new Date(d * 86400000);
        return (
          "<div><b>" +
          c +
          '</b><i style="height:' +
          Math.max(4, (100 * c) / high) +
          'px"></i><span>' +
          (d === day() ? "Hôm nay" : date.getUTCDate() + "/" + (date.getUTCMonth() + 1)) +
          "</span></div>"
        );
      })
      .join("") +
    "</div></section>" +
    '<section class="panel"><div class="sectitle"><h2>Mục tiêu hôm nay</h2>' +
    act("settings", icon("square-pen"), "round plain", "Đổi mục tiêu") +
    '</div><div class="goal"><div class="ring" style="--n:' +
    Math.min(100, percent(n, g)) +
    '%"><b>' +
    Math.min(100, percent(n, g)) +
    "%</b></div><div><h2>" +
    n +
    " / " +
    g +
    " từ</h2><p>" +
    (n >= g ? "Hoàn thành!" : "Còn " + (g - n) + " từ nữa") +
    "</p></div></div></section></div>" +
    '<div class="homegrid"><div class="panel"><h2>Tiến độ theo cấp</h2><div class="rows">' +
    rows() +
    '</div></div><div class="panel"><h2>Đã làm đúng theo kỹ năng</h2><div class="skills">' +
    [1, 2, 3]
      .map(
        (k) =>
          "<div>" +
          icon(glyph[k]) +
          modes[k] +
          "<b>" +
          ids.filter((i) => info(i).skills.includes(k)).length +
          " từ</b></div>",
      )
      .join("") +
    "</div></div></div>" +
    '<div class="note">' +
    icon("info") +
    "<p>Mỗi từ chỉ được tính một lần trong ngày. Một từ được xem là đã thuộc khi bạn trả lời đúng ít nhất 3 lần liên tiếp và đã làm đúng cả đọc, nghe, viết.</p></div>";
}
function settings() {
  dialog(
    '<div class="modalhead"><h2 id="dialogtitle">Cài đặt học tập</h2>' +
      closeBtn +
      '</div><div class="settings"><div><label for="displayName">Tên hiển thị</label><input id="displayName" type="text" maxlength="12" placeholder="Tên của bạn" autocomplete="off" value="' +
      esc(state.displayName) +
      '"></div><div><label>Mục tiêu mỗi ngày</label>' +
      select(
        "goal",
        [5, 10, 15, 20, 30, 50].map((n) => [n, n + " từ"]),
        state.goal,
        "Mục tiêu mỗi ngày",
      ) +
      "</div><div><label>Giọng đọc</label>" +
      select(
        "voice",
        [
          ["auto", "Tự động"],
          ["clip", "Tách âm tiết"],
        ],
        state.voice,
        "Giọng đọc",
      ) +
      "</div>" +
      "<p>Chế độ tự động ưu tiên giọng Quan thoại của máy cho từ ghép. Bạn có thể chọn nghe tách từng âm tiết theo Pinyin.</p><div><label>Mặt trước của thẻ</label>" +
      select(
        "reverse",
        [
          [0, "Chữ Hán"],
          [1, "Nghĩa tiếng Việt"],
        ],
        +state.reverse,
        "Mặt trước của thẻ",
      ) +
      '</div></div><p class="hint">Tiến độ và từ đã lưu được giữ trên trình duyệt này.</p>' +
      act("close", "Xong", "primary wide"),
  );
}

// Xếp thứ tự ưu tiên theo kỹ năng và tiến độ từng từ.
function poolFor(mode) {
  const pool = ids.filter((i) => !state.level || words[i].l === state.level);
  const priority = (i) =>
    weak(i) ? 0 : !learned(i) ? (mode === 0 ? 2 : 3) : !info(i).skills.includes(mode) ? 1 : due(i) ? 2 : 4;
  return pool.sort(
    (a, b) =>
      priority(a) - priority(b) || info(a).seen - info(b).seen || info(a).last - info(b).last || a - b,
  );
}
function choose(pool, label) {
  if (!pool.length) {
    toast("Chưa có từ trong danh sách này.");
    return;
  }
  chosen = { pool, label };
  dialog(
    '<div class="modalhead"><h2 id="dialogtitle">' +
      label +
      "</h2>" +
      closeBtn +
      '</div><p class="modaldesc">Chọn cách học cho ' +
      Math.min(state.goal, pool.length) +
      ' từ trong lượt này.</p><div class="chooser">' +
      modes.map((t, k) => act("choose:" + k, icon(glyph[k], 21) + t, "option")).join("") +
      "</div>",
  );
}
function stash() {
  if (!session.isSingle) {
    let { mode, list, pos, wrong, level, label, custom, source } = session;
    if (session.answered) pos++;
    state.paused = pos < list.length ? { mode, list, pos, wrong, level, label, custom, source } : null;
    save();
  }
}
function start(mode, customList = null, opt = {}) {
  if (pop.open) close();
  quiet();
  stopInk();
  const p = state.paused;
  if (!customList && p && p.mode === mode && state.level === p.level && !p.custom) return resume();
  let pool = customList || poolFor(mode);
  if (!pool.length) {
    toast("Chưa có từ để luyện tập.");
    return;
  }
  session = {
    mode,
    list: pool.slice(0, opt.size || state.goal),
    pos: 0,
    wrong: [],
    level: state.level,
    label: opt.label || levels[state.level][1],
    custom: !!customList,
    isSingle: opt.single || false,
    source: opt.source || null,
  };
  header();
  prepare();
}
function resume() {
  if (!state.paused) return start(0);
  session = JSON.parse(JSON.stringify(state.paused));
  header();
  prepare();
}
function candidates(w, mode) {
  const opts = [w],
    bag = shuffle(words.filter((o) => o.l === w.l));
  for (const v of bag) {
    if (
      opts.some(
        (o) =>
          o.h === v.h ||
          o.v.toLowerCase() === v.v.toLowerCase() ||
          o.p.split("/").some((p) => v.p.split("/").some((q) => normalize(p) === normalize(q))),
      )
    )
      continue;
    if (
      mode === 1 &&
      opts.some((o) =>
        o.v.split(/[,(/]/).some((m) =>
          v.v
            .toLowerCase()
            .split(/[,(/]/)
            .some((n) => n.trim() === m.trim()),
        ),
      )
    )
      continue;
    opts.push(v);
    if (opts.length === 4) break;
  }
  return shuffle(opts);
}
function prepare() {
  quiet();
  stopInk();
  const s = session;
  window.scrollTo(0, 0);
  if (s.pos >= s.list.length) return finish();
  const i = s.list[s.pos],
    w = words[i];
  Object.assign(s, {
    i,
    answered: false,
    flip: false,
    attempt: null,
    ok: false,
    choice: null,
    chars: Array.from(w.h.replaceAll("…", "")),
    part: 0,
    mistakes: 0,
    outline: true,
  });
  if (s.mode === 1 || s.mode === 2) s.options = candidates(w, s.mode);
  stash();
  main.innerHTML =
    '<section class="lesson"><div class="lessonhead"><div>' +
    act("leave", icon("x", 22), "round plain", "Thoát bài học") +
    "<h2>" +
    modes[s.mode] +
    "</h2></div><span>" +
    levelTag(w.l) +
    savedBtn(i) +
    '</span></div><div class="lessonbar">' +
    bar(s.pos, s.list.length) +
    "<b>" +
    (s.pos + 1) +
    " / " +
    s.list.length +
    '</b></div><div class="panel exercise" id="exercise"></div></section>';
  lessonContent();
}

// Hiển thị bài tập theo chế độ người học đã chọn.
function lessonContent() {
  const pane = $("#exercise"),
    s = session,
    w = words[s.i],
    i = s.i;
  let c = "";
  if (s.mode === 0) {
    let front = state.reverse ? '<strong class="vi">' + w.v + "</strong>" : cn(w.h);
    c =
      '<p class="prompt">' +
      (state.reverse
        ? "Bạn nhớ chữ Hán của từ này không?"
        : "Bạn nhớ cách đọc và nghĩa của từ này không?") +
      "</p>" +
      act(
        "flip",
        s.flip
          ? cn(w.h) + '<span class="py">' + w.p + "</span><strong>" + w.v + "</strong>"
          : front + '<span class="flipcue">' + icon("rotate-cw", 18) + "Chạm để lật thẻ</span>",
        "flipbox " + (s.flip ? "back" : ""),
      ) +
      (state.reverse && !s.flip ? "" : sounds(i)) +
      (s.flip
        ? '<div class="pair">' +
          act("rate:0", icon("rotate-ccw", 18) + "Chưa nhớ", "again") +
          act("rate:1", icon("check", 20) + "Đã nhớ", "primary") +
          "</div>"
        : act("flip", "Lật thẻ", "primary wide"));
  } else if (s.mode === 1 || s.mode === 2) {
    const read = s.mode === 1;
    c =
      '<p class="prompt">' +
      (read ? "Đọc chữ Hán và chọn nghĩa đúng" : "Nghe phát âm và chọn chữ Hán đúng") +
      "</p>" +
      (read
        ? '<div class="readword">' +
          cn(w.h) +
          speaker(i) +
          "</div>" +
          (w.h === "还" ? '<p class="py">' + w.p + "</p>" : "")
        : '<div class="hearbox">' +
          act("sound:" + i, icon("volume-2", 36), "biglisten", "Nghe lại") +
          slow(i) +
          "</div>") +
      '<div class="answers">' +
      s.options
        .map((o, j) => {
          let feedback = s.answered ? (o.id === i ? " right" : o.id === s.choice ? " wrong" : "") : "";
          return act(
            "answer:" + j,
            '<span class="letter">' +
              String.fromCharCode(65 + j) +
              "</span><span>" +
              (read ? o.v : cn(o.h)) +
              "</span>" +
              (feedback ? icon(o.id === i ? "circle-check" : "circle-x", 20) : ""),
            "option" + feedback,
            "",
            s.answered ? "disabled" : "",
          );
        })
        .join("") +
      "</div>";
  } else if (s.mode === 3) {
    c =
      '<div class="writeword">' +
      cn(w.h) +
      '<div><b class="py">' +
      w.p +
      "</b><p>" +
      w.v +
      "</p></div>" +
      speaker(i) +
      '</div><div class="writearea"><div id="pad"></div><div class="writepanel"><div class="parts" id="parts"></div><p id="instruction" aria-live="polite"></p><div class="penbuttons">' +
      act("demo", icon("play", 17) + "Xem mẫu", "secondary") +
      act("redraw", icon("rotate-ccw", 17) + "Viết lại", "secondary") +
      act("outline", icon("eye-off", 17) + "Ẩn nét mờ", "secondary") +
      '</div></div></div><div id="inkfoot">' +
      act("skip", "Chưa viết được", "link sub") +
      "</div>";
  } else {
    c =
      '<p class="prompt">Gõ Pinyin có thanh điệu</p><div class="readword">' +
      cn(w.h) +
      speaker(i) +
      "</div><p>" +
      w.v +
      '</p><form id="typing"><input id="typed" aria-label="Nhập Pinyin" lang="en" placeholder="Nhập phiên âm…" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" value="' +
      esc(s.attempt || "") +
      '" ' +
      (s.answered ? "disabled" : "") +
      '><p class="hint">Dùng dấu hoặc số, ví dụ nǐ hǎo hay ni3hao3. Dùng v thay ü, thanh nhẹ dùng 5 hoặc bỏ trống.</p>' +
      (s.answered
        ? ""
        : '<div class="pair">' +
          act("skip", "Chưa nhớ", "secondary") +
          '<button class="primary">Kiểm tra</button></div>') +
      "</form>";
  }
  pane.innerHTML = c + '<div id="feedback" role="status"></div>';
  if (s.mode === 2 && !s.answered) speak(i, false, $(".biglisten"));
  if (s.mode === 3) ink();
  if (s.mode === 4 && !s.answered) {
    $("#typed").focus({ preventScroll: true });
    $("#typing").onsubmit = (e) => {
      e.preventDefault();
      verify();
    };
  }
}

// Chấp nhận Pinyin có dấu hoặc dùng số chỉ thanh điệu.
function verify() {
  const s = session,
    field = $("#typed");
  if (s.answered || !field) return;
  const text = field.value.trim().toLowerCase().normalize("NFC");
  if (!text) {
    toast("Hãy nhập phiên âm trước khi kiểm tra.");
    return;
  }
  const compact = (t) =>
    t
      .toLowerCase()
      .normalize("NFC")
      .replace(/[\s.’'…-]/g, "")
      .replace(/u:|ü/g, "v");
  const marked = words[s.i].p.split("/").map(compact);
  let ok = marked.includes(compact(text));
  const rows = [syllables[s.i]];
  if (alts[s.i]) rows.push(syllables[alts[s.i]]);
  for (let row of rows) {
    let pat = row.replaceAll(" ", "").replaceAll("5", "5?");
    if (words[s.i].h.endsWith("儿") && words[s.i].h !== "女儿") pat = pat.replace(/er5\?$/, "r");
    const flat = compact(text);
    if (
      new RegExp("^" + pat + "$").test(flat) ||
      new RegExp("^" + pat.replace(/([1-4])r$/, "r$1") + "$").test(flat)
    )
      ok = true;
  }
  s.attempt = text;
  judge(ok);
}
function judge(ok) {
  const s = session;
  if (!s || s.answered) return;
  s.answered = true;
  s.ok = ok;
  if (!ok) s.wrong.push(s.i);
  record(s.i, ok, s.mode);
  stash();
  if (s.mode === 0) {
    next();
    return;
  }
  if (s.mode === 3) {
    stopInk();
    $("#inkfoot").innerHTML = "";
    all(".penbuttons button").forEach((b) => (b.disabled = true));
  } else lessonContent();
  const w = words[s.i];
  $("#feedback").innerHTML =
    '<div class="feedback ' +
    (ok ? "right" : "wrong") +
    '">' +
    icon(ok ? "circle-check" : "lightbulb", 23) +
    "<div><strong>" +
    (ok ? "Chính xác!" : s.mode === 3 ? "Cùng luyện lại từ này nhé!" : "Ghi nhớ đáp án này nhé!") +
    "</strong><p>" +
    cn(w.h) +
    " · " +
    w.p +
    " · " +
    w.v +
    "</p></div>" +
    speaker(w.id) +
    "</div>" +
    act("continue", s.pos + 1 === s.list.length ? "Xem kết quả" : "Từ tiếp theo", "primary wide");
  $("#feedback").scrollIntoView({ block: "nearest", behavior: "smooth" });
}
function next() {
  if (!session?.answered) return;
  session.pos++;
  prepare();
}
function stopInk() {
  inkVersion++;
  writer?.cancelQuiz();
  writer?.pauseAnimation?.();
  writer = null;
}

// Hanzi Writer phát mẫu từng nét và kiểm tra đường bút trên ô tập viết.
async function ink(demo = false) {
  stopInk();
  const version = inkVersion,
    s = session,
    box = $("#pad"),
    ins = $("#instruction");
  const ch = s.chars[s.part];
  box.innerHTML = "";
  $("#parts").innerHTML = s.chars
    .map((ch, k) => cn(ch, k < s.part ? "done" : s.part === k ? "now" : ""))
    .join("");
  ins.textContent = "Đang tải mẫu chữ…";
  try {
    // Dữ liệu nét đi kèm trong strokes.js để có thể mở index.html trực tiếp.
    if (version !== inkVersion) return;
    const data = strokeLibrary[ch],
      total = data.strokes.length;
    const hint = (j) => "Viết nét " + j + " / " + total + " bằng chuột hoặc ngón tay.";
    const size = Math.floor(box.clientWidth);
    const wr = (writer = HanziWriter.create(box, ch, {
      width: size,
      height: size,
      padding: 12,
      charDataLoader: () => data,
      showCharacter: false,
      showOutline: s.outline,
      strokeColor: "#075d4c",
      outlineColor: "#dce8e6",
      drawingColor: "#139f78",
      highlightColor: "#f29837",
      highlightCompleteColor: "#07966f",
      strokeAnimationSpeed: 1.05,
      delayBetweenStrokes: 280,
      strokeFadeDuration: 120,
      drawingWidth: 7,
    }));
    if (demo) {
      ins.textContent = "Quan sát thứ tự " + total + " nét, sau đó viết theo.";
      await wr.animateCharacter();
      if (version === inkVersion)
        setTimeout(() => {
          if (version === inkVersion) ink();
        }, 550);
      return;
    }
    ins.textContent = hint(1);
    wr.quiz({
      showHintAfterMisses: 2,
      leniency: 1.14,
      onMistake: ({ strokeNum }) => {
        if (version === inkVersion) {
          s.mistakes++;
          ins.textContent = "Thử lại nét " + (strokeNum + 1) + ". Chú ý vị trí và hướng viết.";
        }
      },
      onCorrectStroke: ({ strokeNum }) => {
        if (version === inkVersion)
          ins.textContent = strokeNum + 1 === total ? "Đã viết xong " + ch + "!" : hint(strokeNum + 2);
      },
      onComplete: () => {
        if (version === inkVersion)
          setTimeout(() => {
            if (version !== inkVersion) return;
            if (s.part + 1 < s.chars.length) {
              s.part++;
              ink();
            } else {
              all(".parts .han").forEach((e) => (e.className = "han done"));
              ins.textContent = "Đã viết đủ các nét!";
              judge(true);
            }
          }, 520);
      },
    });
  } catch (e) {
    if (version === inkVersion) ins.textContent = "Chưa tải được nét chữ. Chọn “Viết lại” để thử lần nữa.";
  }
}
function finish() {
  const s = session,
    wrong = s.wrong.length,
    n = s.list.length;
  if (!s.isSingle) {
    state.paused = null;
    save();
  }
  main.innerHTML =
    '<section class="lesson panel summary"><div class="bubble m0">' +
    icon("trophy", 33) +
    "</div><h1>Hoàn thành lượt học!</h1><p>" +
    modes[s.mode] +
    " · " +
    n +
    ' từ</p><strong class="score">' +
    (n - wrong) +
    " / " +
    n +
    "</strong><p>" +
    (s.mode === 0 ? "Từ bạn đã nhớ" : "Từ trả lời đúng") +
    "</p>" +
    (wrong
      ? '<div class="corrections">' +
        s.wrong
          .map((i) =>
            act(
              "detail:" + i,
              cn(words[i].h) + '<span class="py">' + words[i].p + "</span><span>" + words[i].v + "</span>",
              "itemtext",
            ),
          )
          .join("") +
        "</div>" +
        act("retry", icon("rotate-ccw", 18) + "Ôn lại " + wrong + " từ", "primary wide")
      : "") +
    '<div class="pair">' +
    act("leave", "Quay lại", "secondary") +
    act(
      "again",
      s.isSingle || (s.custom && s.source?.length === s.list.length) ? "Luyện lại" : "Học tiếp",
      "primary",
    ) +
    '</div><div class="cross"><b>Luyện cùng nhóm từ</b><div>' +
    modes
      .map((n, k) => (k === s.mode ? "" : act("switch:" + k, icon(glyph[k], 18) + n, "secondary")))
      .join("") +
    "</div></div></section>";
}
function toggleStar(i) {
  if (star(i)) state.stars = state.stars.filter((n) => n !== i);
  else state.stars.push(i);
  save();
  all('[data-a="star:' + i + '"]').forEach((b) => (b.outerHTML = savedBtn(i)));
  if (!session && page === 1 && lib.status === "saved") results();
  if (!session && page === 2) review();
}

// Xử lý nút bấm từ thuộc tính data-a trong giao diện.
function run(a, k, b, el) {
  const n = Number(k),
    s = session;
  switch (a) {
    case "page":
      navigate(n);
      break;
    case "close":
      close();
      break;
    case "settings":
      settings();
      break;
    case "sound":
      speak(n, false, el);
      break;
    case "slow":
      speak(n, true, el);
      break;
    case "alt":
      speak(n, false, el, true);
      break;
    case "star":
      toggleStar(n);
      break;
    case "detail":
      detail(n);
      break;
    case "level":
      lib = { status: "all", level: n, pg: 0, search: "" };
      navigate(1, false);
      break;
    case "go":
      if (state.paused?.level === state.level) resume();
      else start(0);
      break;
    case "mode":
      start(n);
      break;
    case "prev":
    case "next":
      lib.pg += a === "prev" ? -1 : 1;
      results();
      window.scrollTo(0, 0);
      break;
    case "clear":
      lib = { level: 0, status: "all", search: "", pg: 0 };
      library();
      break;
    case "fromList":
      choose(filtered(), "Học danh sách");
      break;
    case "list":
      lib = { status: k, level: 0, pg: 0, search: "" };
      navigate(1, false);
      break;
    case "review":
      choose(ids.filter(filters[k]), statuses.find((o) => o[0] === k)[1]);
      break;
    case "choose":
      start(n, chosen.pool, { label: chosen.label, source: chosen.pool });
      break;
    case "single":
      start(n, [Number(b)], { single: true });
      break;
    case "leave":
      navigate(page, false);
      break;
    case "flip":
      s.flip = !s.flip;
      lessonContent();
      break;
    case "rate":
      judge(!!n);
      break;
    case "answer":
      if (s.answered) return;
      s.choice = s.options[n].id;
      judge(s.choice === s.i);
      break;
    case "continue":
      next();
      break;
    case "demo":
      ink(true);
      break;
    case "outline":
      s.outline = !s.outline;
      el.innerHTML = icon(s.outline ? "eye-off" : "eye", 17) + (s.outline ? "Ẩn" : "Hiện") + " nét mờ";
      if (writer) {
        if (s.outline) writer.showOutline();
        else writer.hideOutline();
      }
      break;
    case "redraw":
      ink();
      break;
    case "skip":
      judge(false);
      break;
    case "retry":
      start(s.mode, s.wrong, { size: s.wrong.length, label: "Cần luyện lại", single: s.isSingle });
      break;
    case "switch":
      start(n, s.list, { size: s.list.length, label: s.label, single: s.isSingle, source: s.source });
      break;
    case "again": {
      if (s.isSingle) {
        start(s.mode, s.list, { single: true });
        break;
      }
      if (s.source?.length > s.list.length) {
        const rest = s.source.slice(s.list.length);
        start(s.mode, rest, { label: s.label, source: rest });
        break;
      }
      if (s.custom && s.source?.length === s.list.length) {
        start(s.mode, shuffle(s.list), { size: s.list.length, source: s.list });
        break;
      }
      start(s.mode);
      break;
    }
  }
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("button[data-a]");
  if (!el || el.disabled) return;
  const [a, k, b] = el.dataset.a.split(":");
  run(a, k, b, el);
});
document.addEventListener("input", (e) => {
  if (e.target.id === "displayName") {
    state.displayName = e.target.value.normalize("NFC").trim().slice(0, 12);
    save();
    header();
    if (!session && page === 0) home();
    return;
  }
  if (e.target.id === "find") {
    lib.search = e.target.value;
    lib.pg = 0;
    results();
  }
});
document.addEventListener("change", (e) => {
  const t = e.target.dataset.select,
    v = e.target.value;
  if (t === "libLevel" || t === "status") {
    if (t === "libLevel") lib.level = Number(v);
    else lib.status = v;
    lib.pg = 0;
    results();
    return;
  }
  if (t === "goal" || t === "level") state[t] = Number(v);
  if (t === "reverse") state.reverse = v === "1";
  if (t === "voice") state.voice = v;
  save();
  if (!session && (page === 0 || page === 3)) draw();
});
document.addEventListener("keydown", (e) => {
  if (
    pop.open ||
    !session ||
    e.altKey ||
    e.metaKey ||
    e.ctrlKey ||
    e.repeat ||
    e.target.matches("input,select")
  )
    return;
  const s = session;
  if (e.key === "Escape") {
    navigate(page, false);
    return;
  }
  if (!$("#exercise")) return;
  if (e.target.closest("button") && (e.key === " " || e.key === "Enter")) return;
  if (s.answered && e.key === "Enter") next();
  else if (s.mode === 0 && e.key === " ") {
    e.preventDefault();
    s.flip = !s.flip;
    lessonContent();
  } else if (s.mode === 0 && s.flip && ["1", "2"].includes(e.key)) judge(e.key === "2");
  else if ((s.mode === 1 || s.mode === 2) && !s.answered && /^[1-4a-d]$/i.test(e.key)) {
    const j = "abcd".indexOf(e.key.toLowerCase());
    run("answer", j >= 0 ? j : +e.key - 1);
  }
});
navigate(0);
