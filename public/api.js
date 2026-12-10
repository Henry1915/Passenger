// Talks to the Best Ride backend. In production /api/* is proxied to the website project (see netlify.toml).
(function () {
  var base = window.BR_API_BASE || "/api", KEY = "br_passenger_token";
  var st = { get: function () { try { return localStorage.getItem(KEY) } catch (e) { return null } }, set: function (v) { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY) } catch (e) {} } };
  async function real(method, path, body) {
    var h = {}, t = st.get(); if (t) h.authorization = "Bearer " + t; var form = typeof FormData !== "undefined" && body instanceof FormData; if (body && !form) h["content-type"] = "application/json";
    var r;
    try { r = await fetch(base + path, { method: method, headers: h, body: body ? (form ? body : JSON.stringify(body)) : undefined }) }
    catch (e) { var er = new Error("No connection"); er.offline = true; throw er }
    var j = {}; try { j = await r.json() } catch (e) {}
    if (!r.ok) { var e2 = new Error(j.error || "Something went wrong. Try again."); e2.status = r.status; e2.code = j.code; throw e2 }
    return j;
  }
  window.BRAPI = { call: function (m, p, b) { return (window.BR_DEMO ? window.BRDemo.call : real)(m, p, b) }, token: st };
})();
