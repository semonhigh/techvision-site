/* TechVision: жеңіл, жасырын келу статистикасы. IP мекенжайы мен жеке дерек сақталмайды. */
(function () {
  "use strict";
  if (window.__tvt) return; window.__tvt = 1;
  var EP = "https://jonde.onrender.com/api/t";
  function rid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
  function store(s, k) { try { var v = s.getItem(k); if (!v) { v = rid(); s.setItem(k, v); } return v; } catch (e) { return rid(); } }
  var vid = store(localStorage, "tv_vid"), sid = store(sessionStorage, "tv_sid");
  var tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
  function send(ev, d, extra) {
    var o = { site: "tv", ev: ev, d: String(d || "").slice(0, 60), sid: sid, vid: vid, tz: tz,
      lang: (document.documentElement.lang || navigator.language || "").slice(0, 5), w: window.innerWidth || 0 };
    if (extra) for (var k in extra) o[k] = extra[k];
    var body = JSON.stringify(o);
    try { if (navigator.sendBeacon && navigator.sendBeacon(EP, new Blob([body], { type: "text/plain" }))) return; } catch (e) {}
    try { fetch(EP, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: body, keepalive: true }); } catch (e) {}
  }
  // Кіру: қайдан келді
  var ref = ""; try { if (document.referrer) { var r = new URL(document.referrer); if (r.host !== location.host) ref = r.host; } } catch (e) {}
  var q = new URLSearchParams(location.search);
  var src = q.get("utm_source") || q.get("ref") || q.get("src") || "";
  var fresh = false; try { fresh = !sessionStorage.getItem("tv_v"); sessionStorage.setItem("tv_v", "1"); } catch (e) { fresh = true; }
  if (fresh) send("visit", location.pathname, { ref: ref, src: src.slice(0, 40) });
  // Қай бөлімдер қаралды (әр сеанста бір рет)
  function sections() {
    var seen = {}, list = document.querySelectorAll("header[id], section[id]");
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        var id = x.target.id;
        if (x.isIntersecting && !seen[id]) { seen[id] = 1; send("screen", id); io.unobserve(x.target); }
      });
    }, { threshold: 0.35 });
    for (var i = 0; i < list.length; i++) io.observe(list[i]);
  }
  // Басулар: телефон, пошта, Instagram/Threads, негізгі батырмалар, тіл
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    var lb = t.closest && t.closest("button[data-l]");
    if (lb) return send("click", "lang:" + lb.getAttribute("data-l"));
    var a = t.closest && t.closest("a[href]");
    if (!a) return;
    var h = a.getAttribute("href") || "";
    if (/^tel:/i.test(h)) return send("click", "tel");
    if (/^mailto:/i.test(h)) return send("click", "mail");
    if (/^https?:/i.test(h)) { try { var u = new URL(h); if (u.host !== location.host) return send("out", u.host.replace(/^www\./, "")); } catch (e) {} return; }
    var di = a.getAttribute("data-i");
    if (di === "start" || di === "c1" || di === "c2") send("click", di);
  }, true);
  document.addEventListener("submit", function (ev) {
    var f = ev.target; if (!f || f.id !== "f") return;
    var n = document.getElementById("name"), p = document.getElementById("phone");
    if (n && p && n.value.trim() && p.value.trim()) send("click", "form");
  }, true);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", sections); else sections();
})();
