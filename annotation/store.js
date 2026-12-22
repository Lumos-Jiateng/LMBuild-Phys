/* Saves the answers in a Google Sheet through its Apps Script web app (URL in config.js).
   It offers the small store interface that the page uses: doc(path).get() / .set(). No URL = answers stay in the browser. */
(() => {
  const URL_ = window.SHEET_URL || "", page = Number(new URLSearchParams(location.search).get("GROUP"));
  let name = "", got = null, queue = [];
  const call = async (url, opt) => {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 45000);
    try { const r = await fetch(url, { ...opt, signal: c.signal }), j = await r.json(); if (!j.ok) throw new Error(j.error); return j; } finally { clearTimeout(t); }
  };
  const load = () => call(URL_ + "?" + new URLSearchParams({ page, name }), { cache: "no-store" }).then(j => j.objects);
  const snap = d => ({ exists: !!d, data: () => d });
  const send = async items => {
    const body = JSON.stringify({ page, name, items });
    await call(URL_, { method: "POST", headers: { "Content-Type": "text/plain" }, body, keepalive: body.length < 20000 });
  };
  const db = {
    setName(n) { if (n !== name) { name = n; got = null; queue = []; } },
    doc(path) {
      const p = path.split("/"), obj = p[4] === "o" ? p[5] : null, base = p.length === 4;
      return {
        async get() {
          if (!obj && !base) return snap(null);
          if (base || !got) got = await load();
          if (obj) return snap(got[obj]);
          return snap({ objs: Object.fromEntries(Object.entries(got).map(([k, v]) => [k, { at: v.at }])) });
        },
        async set(d) {
          if (obj) { queue = queue.filter(x => x.o !== obj); queue.push({ o: obj, at: d.at, r: d.r }); return; }
          if (!base) return;
          const items = queue; queue = [];
          if (items.length) { await send(items); for (const x of items) if (got) got[x.o] = { r: x.r, at: x.at }; }
        }
      };
    }
  };
  window.claude = { use: async n => !URL_ ? null : n === "db" ? db : n === "user" ? { id: async () => "web" } : null };
})();
