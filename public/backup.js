/* Backup files: turns the app's state into JSON and back.
   A backup may be old, hand-edited or not ours at all, and the app draws much of its state as HTML,
   so unpack() builds a new state from known fields and checks every value instead of trusting the file. */
window.BB_BACKUP = (() => {
  const APP = "bebetter", VERSION = 1;

  class BackupError extends Error {
    constructor(message) { super(message); this.name = "BackupError"; }
  }

  const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
  const obj = v => (isObj(v) ? v : {});
  const list = v => (Array.isArray(v) ? v : []);
  const objects = v => list(v).filter(isObj);
  const str = (v, fallback = "") => (typeof v === "string" ? v : fallback);
  const num = (v, min, max, fallback) => (Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback);
  const int = (v, min, max, fallback) => Math.round(num(v, min, max, fallback));
  const oneOf = (v, options, fallback) => (options.includes(v) ? v : fallback);
  const isDate = k => /^\d{4}-\d{2}-\d{2}$/.test(k) && !isNaN(new Date(k + "T12:00"));
  // Keeps the entries of an object whose key is a YYYY-MM-DD date.
  const byDate = (v, fn) => Object.fromEntries(Object.entries(obj(v)).filter(([k]) => isDate(k)).map(([k, x]) => [k, fn(x)]));

  function habit(h) {
    const days = [0, 1, 2, 3, 4, 5, 6].filter(d => list(h.days).includes(d));
    return { id: str(h.id), name: str(h.name), days: days.length ? days : [0, 1, 2, 3, 4, 5, 6] };
  }

  function food(f) {
    return { n: str(f.n, "Food"), sv: str(f.sv), c: num(f.c, 0, 10000, 0), p: num(f.p, 0, 1000, 0), q: num(f.q, 0.5, 20, 1), m: int(f.m, 0, 3, 0) };
  }

  function task(t) {
    const out = { id: str(t.id), n: str(t.n), d: t.d ? 1 : 0 };
    if (t.m) out.m = 1;
    if (typeof t.from === "string") out.from = t.from;
    return out;
  }

  function day(v) {
    const d = obj(v);
    const out = {
      s: [0, 1, 2, 3, 4].map(i => oneOf(list(d.s)[i], [0, 1, 2], 0)),
      h: list(d.h).filter(id => typeof id === "string"),
      d: int(d.d, 0, 1e9, 0),
      f: objects(d.f).map(x => ({ m: int(x.m, 0, 1440, 0), l: str(x.l) })),
    };
    if ("mo" in d) out.mo = int(d.mo, 0, 5, 0);
    if ("j" in d) out.j = str(d.j);
    if ("fd" in d) out.fd = objects(d.fd).map(food);
    if ("t" in d) out.t = objects(d.t).map(task).filter(t => t.id);
    if (d.x) out.x = 1; // sample history
    return out;
  }

  function place(p, methods) {
    if (!isObj(p) || !Number.isFinite(p.lat) || !Number.isFinite(p.lng)) return null;
    try { new Intl.DateTimeFormat("en", { timeZone: str(p.tz, "?") }); } catch (e) { return null; }
    return {
      name: str(p.name, "My location"), lat: num(p.lat, -90, 90), lng: num(p.lng, -180, 180), tz: p.tz,
      method: oneOf(p.method, methods, "MWL"), asr: oneOf(p.asr, [1, 2], 1), auto: !!p.auto,
    };
  }

  function calories(v) {
    const c = obj(v), p = obj(c.prof);
    const typed = x => (typeof x === "number" ? String(x) : str(x));
    return {
      on: c.on !== false,
      goal: int(c.goal, 800, 6000, 2000),
      pro: int(c.pro, 0, 400, 100),
      src: oneOf(c.src, ["default", "manual", "calc"], "default"),
      my: list(c.my).filter(Array.isArray).slice(0, 60).map(f => [str(f[0], "Food"), str(f[1]), num(f[2], 0, 10000, 0), num(f[3], 0, 1000, 0)]),
      prof: {
        u: oneOf(p.u, ["m", "i"], "m"), sex: oneOf(p.sex, ["m", "f"], "m"),
        age: typed(p.age), w: typed(p.w), h: typed(p.h), ft: typed(p.ft), in: typed(p.in),
        act: oneOf(p.act, ["1.2", "1.375", "1.55", "1.725", "1.9"], "1.55"), aim: oneOf(p.aim, ["lose", "keep", "gain"], "keep"),
      },
    };
  }

  function clean(d, known) {
    const tb = obj(d.tb), fo = obj(d.fo);
    const phrase = Number.isInteger(tb.m) && tb.m >= 0 && tb.m < known.phrases ? tb.m : "after";
    const seen = new Set();
    const target = oneOf(tb.t, [33, 100], 33), step = int(tb.i, 0, 2, 0);
    const out = {
      pal: int(d.pal, 0, known.palettes - 1, 0),
      custom: /^#[0-9a-f]{6}$/i.test(d.custom) ? d.custom : null,
      mode: oneOf(d.mode, ["auto", "light", "dark"], "auto"),
      vo: byDate(d.vo, n => int(n, 0, 1e6, 0)),
      fav: [...new Set(list(d.fav).filter(i => Number.isInteger(i) && i >= 0 && i < known.duas))],
      tb: { m: phrase, i: step, n: int(tb.n, 0, (phrase === "after" ? [33, 33, 34][step] : target) - 1, 0), t: target },
      // A timer that was running when the backup was made is not resumed.
      fo: { dur: oneOf(fo.dur, [15, 25, 45, 60], 25), label: str(fo.label), end: null, left: null, brk: false },
      rev: byDate(d.rev, r => Object.fromEntries(["good", "imp", "goal"].filter(k => typeof obj(r)[k] === "string").map(k => [k, r[k]]))),
      ms: isObj(d.ms) ? Object.fromEntries(Object.entries(d.ms).filter(([, k]) => typeof k === "string" && isDate(k))) : null,
      cal: calories(d.cal),
      habits: objects(d.habits).map(habit).filter(h => h.id && h.name && !seen.has(h.id) && seen.add(h.id)),
      log: byDate(d.log, day),
      sample: !!d.sample,
    };
    if ("pt" in d) out.pt = place(d.pt, known.methods);
    return out;
  }

  return {
    pack: state => JSON.stringify({ app: APP, version: VERSION, exported: new Date().toISOString(), data: state }, null, 1),
    // known: { methods: [ids], phrases, duas, palettes: counts } from the app's own data
    unpack(text, known) {
      let file;
      try { file = JSON.parse(text); } catch (e) { throw new BackupError("That file isn't a BeBetter backup"); }
      if (!isObj(file) || file.app !== APP || !isObj(file.data) || !Array.isArray(file.data.habits) || !isObj(file.data.log)) throw new BackupError("That file isn't a BeBetter backup");
      if (file.version > VERSION) throw new BackupError("This backup is from a newer version of BeBetter");
      return clean(file.data, known);
    },
  };
})();
