// Preview only: a pretend backend inside the page so the app can be tried without a server. Not shipped in production (index.html does not load it).
(function () {
  window.BR_DEMO = true;
  var PLACES = [["Madina Market, Accra", 5.6508, -0.1546], ["Osu Oxford Street, Accra", 5.5557, -0.1822], ["Kotoka Airport, Accra", 5.6052, -0.1668], ["Accra Mall, Tetteh Quarshie", 5.6226, -0.1738], ["Labadi Beach, Accra", 5.5586, -0.1469], ["University of Ghana, Legon", 5.6502, -0.1869]];
  var db = { user: null, trip: null, trips: [], notes: [{ subject: "Welcome to Best Ride", body: "Request your first ride from the home screen.", at: new Date().toISOString() }], t0: 0 };
  var wait = function (v) { return new Promise(function (r) { setTimeout(function () { r(JSON.parse(JSON.stringify(v))) }, 250) }) };
  var fail = function (m, s) { var e = new Error(m); e.status = s || 400; return Promise.reject(e) };
  function dist(a, b, c, d) { var R = 6371, x = (c - a) * Math.PI / 180, y = (d - b) * Math.PI / 180, h = Math.sin(x / 2) ** 2 + Math.cos(a * Math.PI / 180) * Math.cos(c * Math.PI / 180) * Math.sin(y / 2) ** 2; return Math.round(R * 2 * Math.asin(Math.sqrt(h)) * 10) / 10 }
  var fare = function (km) { return Math.round(Math.max(8, 5 + 2 * km) * 100) / 100 };
  function tick() {
    var t = db.trip; if (!t || ["completed", "cancelled"].indexOf(t.status) > -1) return; var s = (Date.now() - db.t0) / 1000, p = t.pickupCoords, d = t.destCoords;
    var st = s < 4 ? "requested" : s < 12 ? "assigned" : s < 15 ? "arrived" : s < 27 ? "started" : "completed";
    if (st !== t.status) { t.status = st; t.events.push({ at: new Date().toISOString(), status: st }); if (st === "assigned") t.driver = { firstName: "Kwame", vehicle: { type: t.type, model: "Toyota Corolla", colour: "Silver", registration: "GR-4821-26" }, contact: null }; if (st === "completed") { t.fare = t.estimatedFare; t.fareIsEstimate = false; db.trips.unshift(t); db.notes.unshift({ subject: "Trip completed", body: "Fare: GHS " + t.fare.toFixed(2), at: new Date().toISOString() }) } }
    if (st === "assigned") { var f = Math.min(1, (s - 4) / 8); t.driverLocation = { lat: p.lat + (1 - f) * 0.012, lng: p.lng - (1 - f) * 0.01, at: new Date().toISOString(), stale: false } }
    if (st === "arrived") t.driverLocation = { lat: p.lat, lng: p.lng, at: new Date().toISOString(), stale: false };
    if (st === "started") { var g = Math.min(1, (s - 15) / 12); t.driverLocation = { lat: p.lat + (d.lat - p.lat) * g, lng: p.lng + (d.lng - p.lng) * g, at: new Date().toISOString(), stale: false } }
  }
  window.BRDemo = { call: function (m, path, b) {
    var q = path.split("?")[0], qs = new URLSearchParams(path.split("?")[1] || ""); b = b || {};
    if (q === "/config") return wait({ emergencyContact: "112", supportPhone: "0302 000 000", paymentMethods: ["cash"], mapCenter: { lat: 5.6, lng: -0.19 } });
    if (q === "/auth/otp/request") return wait({ sent: true, devCode: "123456" });
    if (q === "/auth/otp/verify") { if (b.code !== "123456") return fail("That code does not match."); db.user = { id: "u1", phone: b.phone, name: null, email: null }; return wait({ token: "demo", user: db.user }) }
    if (q === "/me") return db.user ? wait({ user: db.user }) : fail("Sign in", 401);
    if (q === "/me/profile") { Object.assign(db.user, b); return wait({ user: db.user }) }
    if (q === "/auth/logout") { db.user = null; return wait({ ok: true }) }
    if (q === "/geocode") { var s = (qs.get("q") || "").toLowerCase(); return wait({ results: PLACES.filter(function (x) { return x[0].toLowerCase().indexOf(s) > -1 }).map(function (x) { return { label: x[0], lat: x[1], lng: x[2] } }) }) }
    if (q === "/reverse") return wait({ label: "Ridge, Accra" });
    if (q === "/trips/estimate") { var km = dist(b.pickupLat, b.pickupLng, b.destLat, b.destLng); var opts = [{ type: "Car", available: 4, estimatedFare: fare(km) }, { type: "Okada", available: 2, estimatedFare: Math.round((3 + km) * 100) / 100 }, { type: "Moto", available: 0, estimatedFare: Math.round((3 + km) * 100) / 100 }], pr = null;
      if (b.promo) { var ok = String(b.promo).toUpperCase() === "SAVE20"; pr = { code: String(b.promo).toUpperCase(), valid: ok, message: ok ? null : "That promo code is not valid (try SAVE20)" }; if (ok) opts.forEach(function (o) { o.discountGhs = Math.min(5, Math.round(o.estimatedFare * 20) / 100); o.payableGhs = Math.round((o.estimatedFare - o.discountGhs) * 100) / 100; o.promoOk = true }) }
      return wait({ distanceKm: km, durationMin: Math.round(km * 3 + 4), distanceMethod: "straight-line", pricingConfigured: true, note: "Fares are estimates and can change.", options: opts, promo: pr }) }
    if (q === "/trips" && m === "POST") { var km2 = dist(b.pickupLat, b.pickupLng, b.destLat, b.destLng); var sched = b.scheduledFor ? new Date(b.scheduledFor).toISOString() : null; db.t0 = Date.now(); var nt = { id: "TRIP-DEMO" + (db.trips.length + 1), status: "requested", type: b.type, parcel: b.parcel ? Object.assign({ code: "4821" }, b.parcel) : null, pickup: b.pickup, destination: b.destination, pickupCoords: { lat: b.pickupLat, lng: b.pickupLng }, destCoords: { lat: b.destLat, lng: b.destLng }, distanceKm: km2, estimatedFare: b.type === "Car" ? fare(km2) : Math.round((3 + km2) * 100) / 100, fare: null, fareIsEstimate: true, payment: { method: "cash", status: "pending" }, createdAt: new Date().toISOString(), events: [], rating: null, driver: null, driverLocation: null, cancellationFee: null }; if (sched) { nt.status = "scheduled"; nt.scheduledFor = sched; db.trips.unshift(nt); return wait({ trip: nt }) } db.trip = nt; return wait({ trip: db.trip }) }
    if (q === "/trips/me") { tick(); return wait({ trips: (db.trip && ["completed", "cancelled"].indexOf(db.trip.status) < 0 ? [db.trip] : []).concat(db.trips) }) }
    if (/^\/trips\/[^/]+\/messages$/.test(q)) { db.msgs = db.msgs || []; if (m === "POST") { db.msgs.push({ id: "M" + db.msgs.length, from: "passenger", text: b.text, at: new Date().toISOString() }); setTimeout(function () { db.msgs.push({ id: "M" + db.msgs.length, from: "driver", text: "On my way, two minutes.", at: new Date().toISOString() }) }, 1500); return wait({ message: db.msgs[db.msgs.length - 1] }) } return wait({ messages: db.msgs, open: true }) }
    var mt = q.match(/^\/trips\/([^/]+)(?:\/(\w+))?$/);
    if (mt) { var t = db.trip && db.trip.id === mt[1] ? db.trip : db.trips.filter(function (x) { return x.id === mt[1] })[0]; if (!t) return fail("Not found", 404); tick();
      if (!mt[2]) return wait({ trip: t });
      if (mt[2] === "cancel") { t.status = "cancelled"; return wait({ trip: t }) }
      if (mt[2] === "share") return wait({ token: "demo", url: "https://example.com/track.html?t=demo" });
      if (mt[2] === "rate") { t.rating = { stars: b.stars, comment: b.comment }; return wait({ trip: t }) }
      if (mt[2] === "sos") return wait({ report: { id: "REP-DEMO" }, emergencyContact: "112" }) }
    if (q === "/notifications") return wait({ notifications: db.notes });
    if (q === "/notifications/read") return wait({ ok: true });
    if (q === "/reports") return wait({ report: { id: "REP-DEMO" } });
    return fail("Not found", 404);
  } };
})();
