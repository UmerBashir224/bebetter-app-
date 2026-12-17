// BeBetter Salah: the next prayer with a live countdown, today's 5 prayers to tick, and a verse of the day.
// Prayer times are worked out on the phone from its location (no web request). Verses: Sahih International, from the quran-json package.
const NAMES = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
const VERSES = [
  ["Al-Baqarah 2:152", "So remember Me; I will remember you. And be grateful to Me and do not deny Me."],
  ["Al-Baqarah 2:153", "O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient."],
  ["Ali 'Imran 3:139", "So do not weaken and do not grieve, and you will be superior if you are [true] believers."],
  ["Ali 'Imran 3:200", "O you who have believed, persevere and endure and remain stationed and fear Allah that you may be successful."],
  ["An-Nisa 4:28", "And Allah wants to lighten for you [your difficulties]; and mankind was created weak."],
  ["Hud 11:115", "And be patient, for indeed, Allah does not allow to be lost the reward of those who do good."],
  ["Al-'Ankabut 29:69", "And those who strive for Us - We will surely guide them to Our ways. And indeed, Allah is with the doers of good."],
  ["Al-Ahzab 33:41", "O you who have believed, remember Allah with much remembrance."],
  ["Muhammad 47:7", "O you who have believed, if you support Allah, He will support you and plant firmly your feet."],
  ["Qaf 50:16", "And We have already created man and know what his soul whispers to him, and We are closer to him than [his] jugular vein."],
  ["Ar-Rahman 55:13", "So which of the favors of your Lord would you deny."],
  ["Ad-Duhaa 93:5", "And your Lord is going to give you, and you will be satisfied."],
  ["Ash-Sharh 94:5", "For indeed, with hardship [will be] ease."],
  ["Ash-Sharh 94:6", "Indeed, with hardship [will be] ease."],
  ["Al-Baqarah 2:45", "And seek help through patience and prayer, and indeed, it is difficult except for the humbly submissive [to Allah]."],
  ["Al-Baqarah 2:155", "And We will surely test you with something of fear and hunger and a loss of wealth and lives and fruits, but give good tidings to the patient."],
];
// Calculation method by time zone: [fajr angle, isha angle or minutes after maghrib as a string]
const METHODS = { MWL: [18, 17], ISNA: [15, 15], Egypt: [19.5, 17.5], Makkah: [18.5, "90"], Karachi: [18, 18], Gulf: [18.2, 18.2], SEA: [20, 18] };
const methodOf = tz => /^America\//.test(tz) ? "ISNA" : /Riyadh|Aden/.test(tz) ? "Makkah" : /Dubai|Qatar|Kuwait|Bahrain|Muscat/.test(tz) ? "Gulf" : /Karachi|Kolkata|Dhaka|Kabul/.test(tz) ? "Karachi" : /Cairo|Khartoum|Tripoli|Beirut|Damascus|Amman|Baghdad|Jerusalem|Gaza/.test(tz) ? "Egypt" : /Kuala_Lumpur|Singapore|Jakarta|Brunei/.test(tz) ? "SEA" : "MWL";
const asrOf = tz => (/Karachi|Kolkata|Dhaka|Kabul|Tashkent|Istanbul/.test(tz) ? 2 : 1);
const R = Math.PI / 180, sin = d => Math.sin(d * R), cos = d => Math.cos(d * R), tan = d => Math.tan(d * R), asin = x => Math.asin(x) / R, acos = x => Math.acos(x) / R, atan2 = (y, x) => Math.atan2(y, x) / R, acot = x => Math.atan(1 / x) / R;
const fix = (a, b) => a - b * Math.floor(a / b);
const julian = (y, m, d) => { if (m <= 2) { y--; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; };
const sunPos = jd => { const D = jd - 2451545, g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360), L = fix(q + 1.915 * sin(g) + 0.02 * sin(2 * g), 360), e = 23.439 - 0.00000036 * D, RA = atan2(cos(e) * sin(L), cos(L)) / 15; return { decl: asin(sin(e) * sin(L)), eqt: q / 15 - fix(RA, 24) }; };
// The 5 prayer times of a calendar day, as ms. High latitudes use the angle-based rule.
const calcTimes = (day, lat, lng, tz) => {
  const { year: y, month: m, n: d } = partsOf(day), M = METHODS[methodOf(tz)], asrF = asrOf(tz), jd = julian(y, m, d) - lng / (15 * 24);
  const mid = t => fix(12 - sunPos(jd + t).eqt, 24);
  const ang = (a, t, ccw) => { const dc = sunPos(jd + t).decl, T = acos((-sin(a) - sin(dc) * sin(lat)) / (cos(dc) * cos(lat))) / 15; return mid(t) + (ccw ? -T : T); };
  let fajr = ang(M[0], 5 / 24, 1); const rise = ang(0.833, 6 / 24, 1), dhuhr = mid(12 / 24), set = ang(0.833, 18 / 24);
  const dcA = sunPos(jd + 13 / 24).decl, asr = ang(-acot(asrF + tan(Math.abs(lat - dcA))), 13 / 24);
  let isha = typeof M[1] === "string" ? set + +M[1] / 60 : ang(M[1], 18 / 24);
  const night = fix(rise - set, 24), pf = M[0] / 60 * night;
  if (isNaN(fajr) || fix(rise - fajr, 24) > pf) fajr = rise - pf;
  if (typeof M[1] !== "string") { const pi = M[1] / 60 * night; if (isNaN(isha) || fix(isha - set, 24) > pi) isha = set + pi; }
  const base = Date.UTC(y, m - 1, d);
  return [fajr, dhuhr, asr, set, isha].map(h => Math.round(base + (h - lng / 15) * 3600e3));
};
// from start.js, as they are
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const ACC = { light: "#0B7A55", dark: "#34D399" };
const { t, second, main, quiet, box, well, root } = system({ ground: { light: "#F4F6FB", dark: "#10161D" }, well: { light: "#FFFFFF", dark: "#1C2530" }, ink: { light: "#121826", dark: "#EEF2F7" }, gray: { light: "#121826B3", dark: "#EEF2F7B3" }, accent: ACC });
const INK = root.color, LEFT = { maxWidth: "infinity", frameAlign: "leading", textAlign: "leading" };

// The prayer day turns at Fajr, so Isha can be ticked after midnight. With no location yet, at 4 AM.
const info = ctx => {
  const now = ctx.now, tz = ctx.timeZone, loc = ctx.state.loc, today = dayOf(now, tz);
  if (!loc) { const pd = new Date(now).getHours() < 4 ? today - 1 : today; return { pd, T: null }; }
  let pd = today, T = calcTimes(today, loc.lat, loc.lng, tz);
  if (now < T[0]) { pd = today - 1; T = calcTimes(pd, loc.lat, loc.lng, tz); }
  const tomorrowFajr = calcTimes(pd + 1, loc.lat, loc.lng, tz)[0];
  let next = T.findIndex(x => x > now), nextAt = next < 0 ? tomorrowFajr : T[next];
  const cur = next < 0 ? 4 : next - 1;
  return { pd, T, next: next < 0 ? 0 : next, nextAt, cur, tomorrowFajr };
};
const doneOf = (ctx, pd) => (ctx.state.day === pd ? ctx.state.done : []);

widget = {
  layout: 2,
  initialState: { loc: null, day: null, done: [], log: {} },
  refreshMinutes: 60,
  async load(ctx) {
    try {
      const p = await location.current({ maxAge: 3600, place: true });
      ctx.state.loc = { lat: Math.round(p.latitude * 100) / 100, lng: Math.round(p.longitude * 100) / 100, city: (p.place && (p.place.city || p.place.name)) || null };
    } catch (e) { if (ctx.state.loc) { ctx.state.loc = null; return; } throw e; }
  },
  actions: {
    mark(ctx, a) {
      const s = ctx.state, { pd } = info(ctx), done = doneOf(ctx, pd);
      if (done.includes(a.i) === a.on) return;
      s.done = a.on ? [...done, a.i] : done.filter(i => i !== a.i);
      s.day = pd;
      s.log = Object.fromEntries([...Object.entries(s.log).filter(([d]) => +d !== pd && +d > pd - 60), [pd, s.done.length]]);
    },
  },
  timeline(ctx) {
    const { T, tomorrowFajr } = info(ctx), d = new Date(ctx.now);
    const at = [...(T || []), tomorrowFajr, new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 4).getTime()].filter(x => x && x > ctx.now);
    return [...new Set(at)].sort((a, b) => a - b).slice(0, 8).map(x => ({ at: x + 1000, state: {} }));
  },
  relevantNow(ctx) { const { pd, T, cur } = info(ctx); return !!T && cur >= 0 && ctx.now - T[cur] < 30 * 60000 && !doneOf(ctx, pd).includes(cur); },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, { pd, T, next, nextAt, cur } = info(ctx), done = doneOf(ctx, pd), n = done.length;
    const clock = ms => formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: ctx.timeZone }).format(new Date(ms));
    const when = i => (T ? clock(T[i]) : "–");
    // The hero: the next prayer, its time, and a live countdown. With no location: today's count.
    const hero = (size, short) => T
      ? VStack({ align: "leading", spacing: 2 }, second((short ? "Next · " : "Next prayer · ") + clock(nextAt), 15, { minScale: 0.85 }), t(NAMES[next], size, "bold", { accentable: true, contentTransition: "numericText" }),
          HStack({ spacing: 0 }, t("in ", 15, "regular", { color: ACC }), Text({ date: nextAt, style: "timer" }, { font: 15, weight: "semibold", color: ACC, monospacedDigit: true, lineLimit: 1 })))
      : VStack({ align: "leading", spacing: 2 }, second("Prayers today", 15), t(n + " of 5", size, "bold", { accentable: true, contentTransition: "numericText" }), second("Times need location", 15, { minScale: 0.85 }));
    const pick = T ? cur : [0, 1, 2, 3, 4].find(i => !done.includes(i)) ?? 4;
    const tick = (on, i, size = 20) => Icon(on ? "check-circle" : "circle", { font: size, style: on ? "fill" : "bold", color: on ? ACC : { color: INK, opacity: 0.45 }, label: on ? "Prayed" : "Not prayed" });
    const base = { ...root, align: "leading", spacing: 0 };
    if (f === "small") {
      const on = done.includes(pick);
      return VStack(base, hero(28, true), Spacer({ minLength: 4 }),
        (on ? quiet : main)((on ? "Undo " : "Prayed ") + NAMES[pick], "mark", { i: pick, on: !on }, { height: 36, maxWidth: "infinity", margin: { horizontal: -4 } }));
    }
    // The sun path: the day from Fajr to Isha as 1 arc, a dot for each prayer, solid when prayed, and a small ink dot for now.
    const arc = (w, h) => {
      const r = 8, iw = w - 2 * r, ih = h - 2 * r, span = T ? T[4] - T[0] : 1, tOf = ms => T ? 0.04 + 0.92 * Math.max(0, Math.min(1, (ms - T[0]) / span)) : 0.04 + 0.23 * NAMES.indexOf(ms);
      const pt = u => ({ x: r + u * iw, y: r + (1 - 4 * u * (1 - u)) * ih }), nowU = T ? tOf(ctx.now) : null;
      return ZStack({ align: "topLeading", width: w, height: h, frameAlign: "topLeading" },
        Path({ d: [["M", 0, 1], ["Q", 0.5, -1, 1, 1]], width: iw, height: ih, offset: { x: r, y: r }, stroke: { color: INK, opacity: 0.18 }, lineWidth: 4, lineCap: "round" }),
        NAMES.map((nm, i) => { const p = pt(T ? tOf(T[i]) : tOf(nm)), on = done.includes(i); return Circle({ fill: on ? ACC : { color: INK, opacity: 0.22 }, width: 2 * r, height: 2 * r, offset: { x: p.x - r, y: p.y - r } }); }),
        nowU === null ? null : (p => Circle({ fill: INK, width: 6, height: 6, offset: { x: p.x - 3, y: p.y - 3 } }))(pt(nowU)));
    };
    if (f === "medium") {
      const cw = (W - 40 - 16) / 5;
      const cell = i => { const on = done.includes(i); return Button({ action: "mark", args: { i, on: !on } }, VStack({ spacing: 4, width: cw, height: 40 }, tick(on, i), t(NAMES[i], 13, i === pick ? "semibold" : "regular", { color: i === pick ? ACC : INK }))); };
      return VStack(base, HStack({ align: "top", spacing: 12, height: 70 }, VStack({ align: "leading", width: 140 }, hero(28, true)), arc(W - 40 - 152, 66)), Spacer({ minLength: 8 }),
        HStack({ spacing: 4, margin: { horizontal: -4 } }, [0, 1, 2, 3, 4].map(cell)));
    }
    // large and up: hero with the arc, then the 5 prayers as rows.
    const row = (i, h) => { const on = done.includes(i), now = i === pick; return Button({ action: "mark", args: { i, on: !on } }, HStack({ spacing: 12, height: h, maxWidth: "infinity" },
      t(NAMES[i], 15, "semibold", { color: now ? ACC : INK, opacity: on && !now ? 0.6 : 1, maxWidth: "infinity", frameAlign: "leading" }), second(when(i), 15, { monospacedDigit: true, fixedSize: true }), tick(on, i))); };
    const top = (w) => VStack({ align: "leading", spacing: 12, width: w }, hero(34), arc(w, 56));
    const rows = h => List({ id: "salah", spacing: 0 }, [0, 1, 2, 3, 4].map(i => row(i, h)));
    const [ref, text] = VERSES[((pd % VERSES.length) + VERSES.length) % VERSES.length];
    const verse = (w, o = {}) => box({ width: w, height: 151, cornerRadius: "concentric", ...o }, second(ref, 13), t(text, 15, "regular", { lineLimit: 5, ...LEFT }), Spacer({ minLength: 0 }));
    const hist = (w, days) => { const data = Array.from({ length: days }, (_, k) => { const d = pd - days + 1 + k; return (d === pd ? n : ctx.state.log[d] ?? 0) / 5; });
      return VStack({ align: "leading", spacing: 8, width: w }, HStack({ maxWidth: "infinity" }, second("Last " + days + " days"), Spacer(), second(n + " of 5 today")),
        Dots({ data, columns: 14, gap: 0.3, shape: "circle", color: ACC, today: days - 1, width: w })); };
    const w = W - 40;
    if (f === "large") return VStack({ ...base, spacing: 12 }, top(w), rows((H - 40 - 160) / 5));
    if (f === "extraLarge") return VStack({ ...base, spacing: 16 }, top(w), verse(w + 8, { margin: { horizontal: -4 } }), rows(Math.floor((H - 40 - 149 - 151 - 32) / 5)));
    // extraWide (iPad): 2 columns
    const cw = (W - 40 - 32) / 2;
    return HStack({ ...root, align: "top", spacing: 32 }, VStack({ align: "leading", spacing: 12, width: cw, maxHeight: "infinity" }, top(cw), rows((H - 40 - 160) / 5)),
      VStack({ align: "leading", spacing: 16, width: cw, maxHeight: "infinity" }, verse(cw), Spacer({ minLength: 0 }), hist(cw, 28)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const { pd } = info(ctx), n = doneOf(ctx, pd).length; return Gauge({ value: n, min: 0, max: 5, valueLabel: String(n), label: "Salah", style: "circularCapacity" }); },
    rectangular: ctx => { const { pd, T, next, nextAt } = info(ctx), n = doneOf(ctx, pd).length, clock = ms => formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: ctx.timeZone }).format(new Date(ms));
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(T ? NAMES[next] + " · " + clock(nextAt) : "Salah", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
        T ? HStack({ spacing: 0 }, Text("in ", { font: 15 }), Text({ date: nextAt, style: "timer" }, { font: 15, lineLimit: 1, monospacedDigit: true })) : Text(n + " of 5 prayed", { font: 15, lineLimit: 1 }),
        Progress({ value: n, total: 5 })); },
    inline: ctx => { const { T, next, nextAt } = info(ctx); return T ? Text(NAMES[next] + " " + formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: ctx.timeZone }).format(new Date(nextAt))) : Text("Salah today"); },
  },
};
