/** Receives the answers of the annotation page and writes them into this Google Sheet.
 *  "answers" = one row per requirement, always the latest answer.   "log" = every save, never changed (backup).
 *  Set up: open the sheet > Extensions > Apps Script > paste this file > Deploy > New deployment > Web app,
 *  "Execute as: Me", "Who has access: Anyone" > copy the web app URL into config.js of the page. */
var HEAD = ["page", "group", "name", "object", "requirement", "verdict", "feedback", "saved_at"];

function sheet_(name, head) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.appendRow(head); s.setFrozenRows(1); }
  return s;
}
function txt_(x) { return "'" + String(x == null ? "" : x); }  // the leading ' keeps text as text (never a formula or a date)
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function who_(p) {
  var page = Number(p.page), name = String(p.name || "").trim().replace(/\s+/g, " ");
  if (!(page >= 1 && page <= 6 && page % 1 === 0) || !name || name.length > 60) throw new Error("bad page or name");
  return { page: page, name: name, key: page + "|" + name.toLowerCase() };
}
function rows_(s) { var n = s.getLastRow() - 1; return n > 0 ? s.getRange(2, 1, n, HEAD.length).getValues() : []; }
function rowKey_(r) { return r[0] + "|" + String(r[2]).toLowerCase() + "|" + r[3] + "|" + r[4]; }
function line_(r) { return [Number(r[0]), Number(r[1]), txt_(r[2]), txt_(r[3]), txt_(r[4]), txt_(r[5]), txt_(r[6]), txt_(r[7])]; }

/** The stored answers of one person, so that they can continue on another computer. */
function doGet(e) {
  try {
    var w = who_(e.parameter), objects = {};
    rows_(sheet_("answers", HEAD)).forEach(function (r) {
      if (r[0] + "|" + String(r[2]).toLowerCase() !== w.key) return;
      var o = objects[r[3]] = objects[r[3]] || { r: {}, at: 0 };
      o.at = Math.max(o.at, Date.parse(r[7]) || 0);
      if (r[5] || r[6]) { var a = o.r[r[4]] = {}; if (r[5]) a.v = r[5] === "good" ? "ok" : "fix"; if (r[6]) a.n = String(r[6]); }
    });
    return out_({ ok: true, objects: objects });
  } catch (err) { return out_({ ok: false, error: String(err) }); }
}

/** body: {page, name, items: [{o: object, at: ms, r: {R1: {v: "ok"|"fix", n: "text"}}}]} */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var raw = e.postData.contents; if (raw.length > 400000) throw new Error("too large");
    var b = JSON.parse(raw), w = who_(b), items = (b.items || []).slice(0, 40), group = (w.page - 1) % 3 + 1;
    items.forEach(function (it) { if (!/^[a-z0-9_]{1,60}$/.test(it.o)) throw new Error("bad object"); });
    lock.waitLock(25000);
    var s = sheet_("answers", HEAD), log = sheet_("log", ["received_at", "page", "name", "object", "json"]);
    if (!items.length) return out_({ ok: true, saved: 0 });
    var rows = rows_(s), at = {}, lo = Infinity, hi = -1, old = rows.length, now = new Date().toISOString();
    rows.forEach(function (r, i) { at[rowKey_(r)] = i; });
    items.forEach(function (it) {
      var r = it.r || {}, saved = new Date(Math.min(Number(it.at) || Date.now(), Date.now() + 86400000)).toISOString(), seen = {};
      Object.keys(r).forEach(function (q) {
        if (!/^R\d{1,3}$/.test(q)) return;
        var v = r[q].v === "ok" ? "good" : r[q].v === "fix" ? "not really" : "", n = String(r[q].n || "").slice(0, 4000);
        var row = [w.page, group, w.name, it.o, q, v, n, saved], k = rowKey_(row), i = at[k];
        seen[k] = 1;
        if (i === undefined) { if (!v && !n) return; at[k] = rows.length; rows.push(row); }
        else { rows[i] = row; if (i < old) { lo = Math.min(lo, i); hi = Math.max(hi, i); } }
      });
      var pre = w.key + "|" + it.o + "|";  // an answer that was taken back
      Object.keys(at).forEach(function (k) {
        var i = at[k]; if (k.indexOf(pre) !== 0 || seen[k] || !(rows[i][5] || rows[i][6])) return;
        rows[i] = [w.page, group, w.name, it.o, rows[i][4], "", "", saved]; if (i < old) { lo = Math.min(lo, i); hi = Math.max(hi, i); }
      });
    });
    if (hi >= 0) s.getRange(lo + 2, 1, hi - lo + 1, HEAD.length).setValues(rows.slice(lo, hi + 1).map(line_));
    if (rows.length > old) s.getRange(old + 2, 1, rows.length - old, HEAD.length).setValues(rows.slice(old).map(line_));
    log.getRange(log.getLastRow() + 1, 1, items.length, 5).setValues(items.map(function (it) {
      return [txt_(now), w.page, txt_(w.name), txt_(it.o), txt_(JSON.stringify(it.r || {}).slice(0, 49000))]; }));
    SpreadsheetApp.flush();
    return out_({ ok: true, saved: items.length });
  } catch (err) { return out_({ ok: false, error: String(err) }); }
  finally { lock.releaseLock(); }
}
