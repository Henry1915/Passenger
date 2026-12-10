(function () {
  var $ = function (s, r) { return (r || document).querySelector(s) }, api = BRAPI.call, root = $("#app");
  var E = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] }) };
  var money = function (n) { return "GHS " + Number(n).toFixed(2) };
  var S = { screen: "welcome", tab: "home", user: null, cfg: { paymentMethods: ["cash"], emergencyContact: "", supportPhone: "" }, pickup: null, dest: null, field: "dest", results: [], est: null, type: "Car", when: "now", whenAt: "", parcel: { item: "", receiverName: "", receiverPhone: "" }, pay: "cash",
    trip: null, trips: [], notes: [], offline: false, msg: "", phone: "", sent: null, stars: 0, modal: null, reportTrip: "", justDone: false };
  var ACTIVE = ["requested", "assigned", "arrived", "started"], poll = null, tmr = null, toastT = null;
  var IC = {
    card: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>', shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>', chev: '<path d="M9 6l6 6-6 6"/>', tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>', trips: '<path d="M4 6h16M4 12h16M4 18h10"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', car: '<path d="M5 16v-4l2-5h10l2 5v4M3 16h18M7 19v-3M17 19v-3"/>', bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7zM10 20a2 2 0 0 0 4 0"/>',
    pin: '<path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>', back: '<path d="M15 5l-7 7 7 7"/>', loc: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>', phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'
  };
  var ic = function (n, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ' + (w ? 'width="' + w + '" height="' + w + '"' : "") + '>' + IC[n] + '</svg>' };
  var LOGO = '<span class="logo"><svg viewBox="0 0 96 96"><path d="M48 8c-16 0-28 12-28 27 0 20 28 51 28 51s28-31 28-51C76 20 64 8 48 8z" fill="#fff"/><circle cx="48" cy="35" r="11" fill="#F5B700"/></svg>Best Ride</span>';

  function toast(m) { clearTimeout(toastT); var t = $(".toast"); if (t) t.remove(); var d = document.createElement("div"); d.className = "toast"; d.textContent = m; root.appendChild(d); toastT = setTimeout(function () { d.remove() }, 3500) }
  async function call(m, p, b) {
    try { var r = await api(m, p, b); if (S.offline) { S.offline = false; banner() } return r }
    catch (e) { if (e.offline) { S.offline = true; banner() } if (e.status === 401 && S.user) { signedOut() } throw e }
  }
  function banner() { var b = $(".banner.bad"); if (S.offline && !b) { var d = document.createElement("div"); d.className = "banner bad"; d.textContent = "No connection. We will keep trying."; root.prepend(d) } else if (!S.offline && b) b.remove() }
  function signedOut() { BRAPI.token.set(null); S.user = null; S.trip = null; stopPoll(); go("welcome") }
  function go(s, o) { S.screen = s; S.msg = ""; if (o) for (var k in o) S[k] = o[k]; render() }

  // ---------- views ----------
  function nav() {
    var b = function (k, l, i) { return '<button data-tab="' + k + '"' + (S.tab === k ? ' aria-current="page"' : "") + '>' + ic(i) + l + '</button>' };
    return '<nav class="nav" aria-label="Main">' + b("home", "Home", "home") + b("trips", "Trips", "trips") + '<button class="fab" data-act="newride" aria-label="Request a ride">' + ic("car", 28) + '</button>' + b("help", "Help", "help") + b("profile", "Account", "user") + '</nav>' }
  function back(to) { return '<button data-go="' + to + '" aria-label="Back" style="width:36px;height:36px;margin-left:-8px;color:#fff">' + ic("back", 26) + '</button>' }
  var SLIDES = [["Welcome to Best Ride", "Request a car or a bike in a few taps."], ["Follow your driver", "Watch them arrive on the map and share your trip."], ["Ride with confidence", "Every driver is checked, and help is one tap away."]];
  function V_welcome() {
    var i = S.slide || 0;
    return '<section class="scr auth wel"><i class="orb o1"></i><i class="orb o2"></i><i class="orb o3"></i><div class="orbit"><span class="ring"></span><span class="bead b1"></span><span class="bead b2"></span><div class="gtile big"><svg viewBox="0 0 96 96"><defs><linearGradient id="gp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9B7BF0"/><stop offset="1" stop-color="#4A1FA5"/></linearGradient></defs><path d="M48 8c-16 0-28 12-28 27 0 20 28 51 28 51s28-31 28-51C76 20 64 8 48 8z" fill="url(#gp)"/><circle cx="48" cy="35" r="11" fill="#F5B700"/></svg></div></div>' +
      '<h1 class="whead">' + SLIDES[i][0] + '</h1><p class="sub wsub">' + SLIDES[i][1] + '</p>' +
      '<div class="dots" role="tablist" aria-label="Intro">' + SLIDES.map(function (x, k) { return '<button data-slide="' + k + '" aria-label="Page ' + (k + 1) + '"' + (k === i ? ' aria-current="true"' : "") + '></button>' }).join("") + '</div>' +
      '<button class="gbtn" data-act="start">Get started<i><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></button>' +
      '<button class="gtxt" data-act="start">Sign in</button><p class="small" style="text-align:center;color:#6E6890;margin:6px 0 0">By continuing you agree to the Best Ride terms and privacy policy.</p></section>' }
  function V_phone() {
    return '<section class="scr auth"><i class="orb o1"></i><i class="orb o2"></i><i class="orb o3"></i><button class="gback" data-go="welcome" aria-label="Back">' + ic("back", 22) + '</button><div class="gtile" style="margin-top:0"><svg viewBox="0 0 96 96"><defs><linearGradient id="gp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8E6BE8"/><stop offset="1" stop-color="#4A1FA5"/></linearGradient></defs><path d="M48 8c-16 0-28 12-28 27 0 20 28 51 28 51s28-31 28-51C76 20 64 8 48 8z" fill="url(#gp)"/><circle cx="48" cy="35" r="11" fill="#F5B700"/></svg></div><h1>Welcome</h1><p class="sub">enter your phone number</p>' +
      '<label class="gin"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg><input id="ph" aria-label="Phone number" type="tel" inputmode="tel" autocomplete="tel" placeholder="024 000 0000" value="' + E(S.phone) + '"></label><div class="err" id="er" role="alert">' + E(S.msg) + '</div>' +
      '<button class="gbtn" data-act="sendcode">Send code<i><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></button><div class="gnote">We will text you a 6-digit code. No password needed.</div></section>' }
  function V_code() {
    return '<section class="scr auth"><i class="orb o1"></i><i class="orb o2"></i><i class="orb o3"></i><button class="gback" data-go="phone" aria-label="Back">' + ic("back", 22) + '</button><div class="gtile" style="margin-top:0"><svg viewBox="0 0 96 96"><defs><linearGradient id="gp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8E6BE8"/><stop offset="1" stop-color="#4A1FA5"/></linearGradient></defs><path d="M48 8c-16 0-28 12-28 27 0 20 28 51 28 51s28-31 28-51C76 20 64 8 48 8z" fill="url(#gp)"/><circle cx="48" cy="35" r="11" fill="#F5B700"/></svg></div><h1>Enter the code</h1><p class="sub">sent to ' + E(S.phone) + '</p>' +
      '<label class="gin"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><input id="cd" aria-label="6-digit code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="6-digit code" style="letter-spacing:.3em;font-size:1.15rem"></label>' +
      (S.sent ? '<p class="small muted center" style="margin:0 0 8px">Test code: <b>' + E(S.sent) + '</b></p>' : "") + '<div class="err" id="er" role="alert">' + E(S.msg) + '</div><button class="gbtn" data-act="verify">Continue<i><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></button><button class="gtxt" data-act="sendcode">Send a new code</button></section>' }
  function greet() { var h = new Date().getHours(); return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening" }
  function V_home() {
    var u = S.user || {}, nm = u.name || "there", unread = S.notes.filter(function (n) { return !n.read }).length, places = u.places || [], recent = S.trips.slice(0, 2);
    var tile = function (t, col, icn) { return '<button class="qt ' + col + '" data-qtype="' + t + '"><span class="tw">' + ic(icn, 26) + '</span>' + (t === "Moto" ? "Delivery" : t) + '</button>' };
    return '<section class="scr"><div class="hdr dash-hdr"><div class="row"><span class="avatar" style="background:#fff;color:var(--brand)">' + E(nm.charAt(0).toUpperCase()) + '</span><div><small style="opacity:.85">' + greet() + '</small><h1 style="font-size:1.25rem">' + E(nm) + '</h1></div><span class="sp"></span><button class="pillbtn" data-act="notes" aria-label="Notifications">' + ic("bell", 18) + (unread ? '<b>' + unread + '</b>' : "") + '</button></div></div>' +
      '<div class="sheet" style="padding-top:0"><div class="herocard"><span class="small" style="opacity:.85">Ready when you are</span><button class="searchbar" data-act="newride">' + ic("pin", 20) + '<span>Where to?</span></button>' +
      (places.length ? '<div class="chips on-dark">' + places.slice(0, 3).map(function (p, i) { return '<button data-place="' + i + '">' + ic("pin", 14) + E(p.name) + '</button>' }).join("") + '</div>' : "") + '</div>' +
      '<div class="qts">' + tile("Car", "t1", "car") + tile("Okada", "t2", "trips") + tile("Moto", "t3", "loc") + '</div>' +
      '<div class="promo"><div><h2>Send a parcel</h2><p>A rider collects it and delivers it to your receiver.</p><button class="btn sm" style="background:#fff;color:#B35A00;width:auto;display:inline-flex" data-qtype="Moto">Send a delivery</button></div><img src="img/moto-thumb.webp" alt="" width="110" height="110"></div>' +
      '<h3>Recent trips</h3>' + (recent.length ? '<div class="list">' + recent.map(function (t) { return '<button data-trip="' + t.id + '"><span><b>' + E(t.destination) + '</b><br><span class="small muted">' + dt(t.createdAt) + '</span></span><span class="sp"></span><b>' + (t.fare != null ? money(t.fare) : "") + '</b></button>' }).join("") + '</div>' : '<p class="muted small">Your rides will show up here.</p>') + '</div>' + nav() + '</section>' }
  function V_book() {
    var hasP = S.pickup && S.pickup.lat != null, hasD = S.dest && S.dest.lat != null;
    var pins = []; if (hasP) pins.push({ lat: S.pickup.lat, lng: S.pickup.lng, kind: "pickup" }); if (hasD) pins.push({ lat: S.dest.lat, lng: S.dest.lng, kind: "dest" });
    return '<section class="scr"><div class="mapbox map-top" id="map"></div><div class="row" style="position:absolute;left:16px;right:16px;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:4">' + LOGOCHIP() + '<span class="sp"></span><button data-act="notes" aria-label="Notifications" style="width:42px;height:42px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 2px 10px #0003;color:var(--brand)">' + ic("bell", 22) + (S.notes.some(function (n) { return !n.read }) ? '<i style="position:absolute;top:9px;right:12px;width:9px;height:9px;border-radius:50%;background:#E5484D"></i>' : "") + '</button></div>' +
      '<div class="sheet" style="margin-top:-24px"><h2>Where to?</h2>' +
      '<div class="fld"><div class="row"><span class="dot g"></span><input class="in" id="pu" placeholder="Pickup location" value="' + E(S.pickup ? S.pickup.label : "") + '" data-field="pickup"><button data-act="locate" aria-label="Use my location" style="width:46px;height:46px;border-radius:12px;background:#EFE9FB;color:var(--brand);display:grid;place-items:center;flex:none">' + ic("loc", 22) + '</button></div></div>' +
      '<div class="fld"><div class="row"><span class="dot p"></span><input class="in" id="de" placeholder="Search destination" value="' + E(S.dest ? S.dest.label : "") + '" data-field="dest" autocomplete="off"></div></div>' +
      '<div class="chips">' + ((S.user && S.user.places) || []).map(function (p, i) { return '<button data-place="' + i + '">' + ic("pin", 16) + E(p.name) + '</button>' }).join("") + (hasD && S.dest.label ? ["Home", "Work"].map(function (n) { return '<button class="add" data-act="saveplace" data-name="' + n + '">Save as ' + n + '</button>' }).join("") : "") + '</div>' +
      '<div class="err" id="er" role="alert">' + E(S.msg) + '</div><ul class="res" id="res"></ul>' +
      '<button class="btn" data-act="options"' + (hasP && hasD ? "" : " disabled") + '>See ride options</button></div>' + nav() + '</section>' }
  function LOGOCHIP() { return '<span style="background:#fff;color:var(--brand);border-radius:99px;padding:6px 12px;box-shadow:0 2px 10px #0003" class="logo"><svg viewBox="0 0 96 96" style="width:22px;height:22px"><path d="M48 8c-16 0-28 12-28 27 0 20 28 51 28 51s28-31 28-51C76 20 64 8 48 8z" fill="#4A1FA5"/><circle cx="48" cy="35" r="11" fill="#F5B700"/></svg>Best Ride</span>' }
  function V_options() {
    var e = S.est, o = e.options.map(function (x) {
      var none = x.available === 0, on = S.type === x.type;
      return '<button class="opt" data-type="' + x.type + '" aria-pressed="' + on + '"><img class="vthumb" alt="" src="img/' + (x.type === "Car" ? "car" : "moto") + '-thumb.webp"><span><b>' + (x.type === "Moto" ? "Delivery (Moto)" : x.type) + '</b><span class="small muted">' + (none ? "No drivers nearby" : x.available + " nearby") + '</span></span><span class="fare">' + (x.payableGhs != null && x.discountGhs > 0 ? '<s class="muted" style="font-weight:500;font-size:.8rem">' + money(x.estimatedFare) + '</s> ' + money(x.payableGhs) + "<small>with " + E(S.est.promo.code) + "</small>" : x.estimatedFare != null ? money(x.estimatedFare) + "<small>estimate</small>" : "<small>Fare to be confirmed</small>") + '</span></button>' }).join("");
    var cur = e.options.filter(function (x) { return x.type === S.type })[0];
    return '<section class="scr"><div class="mapbox map-top" id="map"></div><div class="row" style="position:absolute;left:12px;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:4"><button data-go="book" aria-label="Back" style="width:42px;height:42px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 2px 10px #0003;color:var(--brand)">' + ic("back", 22) + '</button></div>' +
      '<div class="sheet" style="margin-top:-24px"><h2>Choose a ride</h2><p class="small muted" style="margin:-6px 0 12px">' + E(S.pickup.label) + ' to ' + E(S.dest.label) + ' &middot; ' + e.distanceKm + ' km' + (e.distanceMethod === "straight-line" ? " (straight line)" : "") + '</p>' + o +
      '<div class="row card" style="margin:4px 0 10px"><span class="small muted">When</span><span class="sp"></span><select class="in" id="when" style="width:auto;min-height:40px"><option value="now"' + (S.when !== "later" ? " selected" : "") + '>Now</option><option value="later"' + (S.when === "later" ? " selected" : "") + '>Later</option></select></div>' + (S.when === "later" ? '<div class="fld"><input class="in" id="whenat" type="datetime-local" value="' + E(S.whenAt || "") + '" min="' + E(localIso(30)) + '" aria-label="Pickup time"><p class="small muted" style="margin:4px 0 0">At least 20 minutes from now, up to 7 days ahead. We start looking for a driver 10 minutes before.</p></div>' : "") + (S.type === "Moto" ? '<div class="card" style="margin:4px 0 10px"><b class="small">Parcel details</b><input class="in" id="pi" maxlength="120" placeholder="What are you sending?" value="' + E(S.parcel.item) + '" data-parcel="item" style="margin-top:8px"><input class="in" id="pn" maxlength="80" placeholder="Receiver name" value="' + E(S.parcel.receiverName) + '" data-parcel="receiverName" style="margin-top:8px"><input class="in" id="pp" type="tel" maxlength="20" placeholder="Receiver phone" value="' + E(S.parcel.receiverPhone) + '" data-parcel="receiverPhone" style="margin-top:8px"></div>' : '') +
      '<div class="row" style="margin:2px 0 10px"><input class="in" id="promo" placeholder="Promo code" autocapitalize="characters" value="' + E(S.promo || "") + '" style="min-height:44px"><button class="btn alt sm" data-act="applypromo" style="width:auto;margin:0;padding:0 18px">Apply</button></div>' +
      (S.est.promo ? '<p class="small" style="margin:-4px 0 10px;color:' + (S.est.promo.valid ? "#17803D" : "#C0392B") + '">' + (S.est.promo.valid ? E(S.est.promo.code) + " applied. The discount is taken off your fare at the end of the trip." : E(S.est.promo.message || "That code can not be used")) + '</p>' : "") +
      '<div class="row card" style="margin:4px 0 14px"><span class="small muted">Pay by</span><span class="sp"></span>' + (S.cfg.paymentMethods.length > 1 ? '<select class="in" id="pay" style="width:auto;min-height:40px">' + S.cfg.paymentMethods.map(function (m) { return '<option value="' + E(m) + '"' + (m === S.pay ? " selected" : "") + '>' + E(m) + '</option>' }).join("") + '</select>' : '<b>' + E(S.pay === "cash" ? "Cash to driver" : S.pay) + '</b>') + '</div>' +
      '<div class="err" id="er" role="alert">' + E(S.msg) + '</div><button class="btn" data-act="request"' + (cur && cur.available === 0 ? " disabled" : "") + '>' + (S.when === "later" ? "Schedule " + (S.type === "Moto" ? "delivery" : E(S.type)) : S.type === "Moto" ? "Request delivery" : "Request " + E(S.type)) + '</button>' +
      (cur && cur.available === 0 ? '<button class="btn alt sm" data-act="options">Check again</button>' : '<p class="small muted center" style="margin:10px 0 0">' + E(e.note || "") + '</p>') + '</div></section>' }
  function V_searching() {
    return '<section class="scr"><div class="hdr"><div class="row">' + LOGO + '</div><h1 style="margin-top:12px">Finding your driver</h1><p>' + E(S.trip.pickup) + '</p></div><div class="sheet"><div class="pulse">' + ic("car", 48) + '</div><p class="center"><b>Looking for a driver near you</b><br><span class="muted small">This usually takes a minute. You can cancel any time.</span></p>' +
      (S.trip.estimatedFare != null ? '<p class="center small">Estimated fare ' + money(S.trip.estimatedFare) + '</p>' : "") + '<button class="btn ghost" data-act="cancel">Cancel request</button></div></section>' }
  function driverCard(t) { var d = t.driver || {}, v = d.vehicle || {};
    return '<div class="row card"><span class="avatar">' + E((d.firstName || "D").charAt(0)) + '</span><div><b>' + E(d.firstName || "Your driver") + '</b><div class="small muted">' + E([v.colour, v.model].filter(Boolean).join(" ") || v.type || "") + '</div></div><span class="sp"></span>' + (v.registration ? '<span class="pill" style="font-size:.95rem;letter-spacing:.04em">' + E(v.registration) + '</span>' : "") + '</div>' }
  function stepper(status, labels) {
    var order = ["requested", "assigned", "arrived", "started", "completed"], i = order.indexOf(status); if (i < 0) i = 0;
    return '<ol class="stepper" aria-label="Trip progress">' + labels.map(function (l, k) { return '<li class="' + (k < i ? "done" : k === i ? "now" : "") + '"><i>' + (k < i ? "&#10003;" : "") + '</i><span>' + l + '</span></li>' }).join("") + '</ol>' }
  function parcelCard(t) { return t.parcel ? '<div class="card" style="margin:10px 0;text-align:center"><span class="small muted">Delivery code for ' + E(t.parcel.receiverName) + '</span><div style="font-size:2rem;font-weight:800;letter-spacing:.35em;color:var(--brand)">' + E(t.parcel.code) + '</div><p class="small muted" style="margin:4px 0 0">Give this code to the receiver. The rider only hands over the parcel when it is entered.</p></div>' : "" }
  var chatT = null;
  function bubbles(l) { return l.length ? l.map(function (m) { return '<div class="bub' + (m.from === "passenger" ? " me" : "") + '">' + E(m.text) + '<small>' + new Date(m.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + '</small></div>' }).join("") : '<p class="muted center small" style="margin-top:20px">No messages yet. Say where you are waiting.</p>' }
  function V_chat() {
    return '<section class="scr"><div class="hdr"><button data-act="chatback" aria-label="Back" style="width:36px;height:36px;margin-left:-8px;color:#fff">' + ic("back", 26) + '</button><h1 style="margin-top:8px">Message your driver</h1></div><div class="sheet" style="display:flex;flex-direction:column"><div class="msgs" id="msgs">' + bubbles(S.chat || []) + '</div><div class="err" id="er" role="alert"></div><div class="chatbar"><input class="in" id="mtx" maxlength="300" placeholder="Type a message" autocomplete="off"><button class="btn" data-act="chatsend">Send</button></div></div></section>' }
  async function loadChat() { if (!S.trip) return; try { var r = await call("GET", "/trips/" + S.trip.id + "/messages"); if (JSON.stringify(r.messages) !== JSON.stringify(S.chat)) { S.chat = r.messages; var el = $("#msgs"); if (el) { el.innerHTML = bubbles(S.chat); el.scrollTop = el.scrollHeight } } } catch (e) {} }
  var PSTEPS = ["Requested", "Driver assigned", "Arrived", "On the way", "Completed"];
  function V_driver() {
    var t = S.trip, arr = t.status === "arrived", dl = t.driverLocation, stale = dl && dl.stale;
    return '<section class="scr"><div class="mapbox map-top" id="map"></div><div style="position:absolute;right:12px;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:4"><button class="sos" data-act="sos" style="position:static">SOS</button></div>' +
      '<div class="sheet" style="margin-top:-24px"><h2>' + (arr ? "Your driver has arrived" : "Your driver is on the way") + '</h2>' + driverCard(t) + parcelCard(t) +
      (stale ? '<div class="banner" style="border-radius:12px;margin-top:10px">Driver location is not updating right now. Last seen ' + ago(dl.at) + '.</div>' : !dl ? '<p class="small muted" style="margin:10px 0 0">Waiting for the driver\'s location...</p>' : "") +
      '<dl style="margin:14px 0;display:grid;grid-template-columns:auto 1fr;gap:6px 14px" class="small"><dt class="muted">Pickup</dt><dd style="margin:0">' + E(t.pickup) + '</dd><dt class="muted">Destination</dt><dd style="margin:0">' + E(t.destination) + '</dd>' + (t.estimatedFare != null ? '<dt class="muted">Estimate</dt><dd style="margin:0">' + money(t.estimatedFare) + ' &middot; ' + E(t.payment.method) + '</dd>' : "") + '</dl>' +
      (t.driver && t.driver.contact ? '<a class="btn alt sm" href="tel:' + E(t.driver.contact) + '">' + ic("phone", 20) + ' Call driver</a>' : "") +
      '<button class="btn alt sm" data-act="chat">' + ic("help", 20) + ' Message driver</button><button class="btn alt sm" data-act="share">Share trip with a friend</button><button class="btn ghost sm" data-act="cancel">Cancel ride</button></div></section>' }
  function V_trip() {
    var t = S.trip;
    return '<section class="scr"><div class="mapbox map-top" id="map"></div><div style="position:absolute;right:12px;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:4"><button class="sos" data-act="sos" style="position:static">SOS</button></div>' +
      '<div class="sheet" style="margin-top:-24px"><span class="pill g">Trip in progress</span><h2 style="margin-top:8px">Heading to ' + E(t.destination) + '</h2>' + stepper("started", PSTEPS) + driverCard(t) + parcelCard(t) +
      (t.driverLocation && t.driverLocation.stale ? '<div class="banner" style="border-radius:12px;margin-top:10px">Location is not updating right now. Last seen ' + ago(t.driverLocation.at) + '.</div>' : "") +
      '<p class="small muted mt">Pay the driver at the end of the trip' + (t.estimatedFare != null ? '. Estimated fare ' + money(t.estimatedFare) : "") + '.</p><button class="btn alt sm" data-act="chat">' + ic("help", 20) + ' Message driver</button><button class="btn alt sm" data-act="share">Share trip with a friend</button><button class="btn alt sm" data-tab="help">Contact support</button></div></section>' }
  function V_done() {
    var t = S.trip;
    return '<section class="scr"><div class="hdr"><div class="row">' + LOGO + '</div><h1 style="margin-top:12px">You have arrived</h1><p>Thanks for riding with Best Ride</p></div><div class="sheet"><div class="big">' + money(t.payableGhs != null ? t.payableGhs : t.fare) + '</div>' + (t.promo && t.promo.discountGhs ? '<p class="center small" style="margin:0;color:#17803D">Fare ' + money(t.fare) + ' &minus; ' + E(t.promo.code) + ' ' + money(t.promo.discountGhs) + '</p>' : "") + '<p class="center muted small">' + (t.payment.method === "cash" ? "Pay your driver in cash" : "Paid by " + E(t.payment.method)) + '</p>' +
      '<div class="card small" style="margin:12px 0"><div class="row"><span class="dot g"></span>' + E(t.pickup) + '</div><div class="row" style="margin-top:8px"><span class="dot p"></span>' + E(t.destination) + '</div>' + (t.distanceKm != null ? '<div class="muted" style="margin-top:8px">' + t.distanceKm + ' km &middot; ' + E(t.type) + '</div>' : "") + '</div>' +
      (t.rating ? '<p class="center"><b>Thanks for rating ' + t.rating.stars + ' stars.</b></p>' : '<h3 class="center">Rate ' + E((t.driver || {}).firstName || "your driver") + '</h3><div class="stars" role="group" aria-label="Rating">' + [1, 2, 3, 4, 5].map(function (n) { return '<button data-star="' + n + '" aria-pressed="' + (S.stars >= n) + '" aria-label="' + n + ' stars">★</button>' }).join("") + '</div><textarea class="in" id="cm" placeholder="Add a comment (optional)"></textarea><div class="err" id="er">' + E(S.msg) + '</div><button class="btn" data-act="rate">Submit rating</button>') +
      '<button class="btn ' + (t.rating ? "" : "ghost") + '" data-act="finish" style="margin-top:10px">Done</button></div></section>' }
  function V_trips() {
    var l = S.trips.length ? S.trips.map(function (t) { return '<button data-trip="' + t.id + '"><span class="ico" style="width:42px;height:42px;border-radius:12px;background:#EFE9FB;display:grid;place-items:center;color:var(--brand);flex:none">' + ic("car", 22) + '</span><span><b>' + E(t.destination) + '</b><br><span class="small muted">' + dt(t.createdAt) + '</span></span><span class="sp"></span><span style="text-align:right"><b>' + (t.fare != null ? money(t.fare) : "") + '</b><br><span class="pill ' + (t.status === "completed" ? "g" : t.status === "cancelled" ? "r" : "") + '">' + E(t.status) + '</span></span></button>' }).join("") : '<p class="muted center" style="margin-top:40px">No trips yet. Your rides will appear here.</p>';
    return '<section class="scr"><div class="hdr"><h1>Your trips</h1></div><div class="sheet list">' + l + '</div>' + nav() + '</section>' }
  function V_tripdetail() {
    var t = S.sel;
    return '<section class="scr"><div class="hdr">' + back("trips") + '<h1 style="margin-top:8px">Trip details</h1><p>' + dt(t.createdAt) + '</p></div><div class="sheet"><span class="pill ' + (t.status === "completed" ? "g" : t.status === "cancelled" ? "r" : "") + '">' + E(t.status) + '</span>' +
      '<dl style="display:grid;grid-template-columns:auto 1fr;gap:10px 16px;margin:16px 0"><dt class="muted">From</dt><dd style="margin:0">' + E(t.pickup) + '</dd><dt class="muted">To</dt><dd style="margin:0">' + E(t.destination) + '</dd><dt class="muted">Ride</dt><dd style="margin:0">' + E(t.type) + (t.distanceKm != null ? " &middot; " + t.distanceKm + " km" : "") + '</dd>' +
      (t.driver ? '<dt class="muted">Driver</dt><dd style="margin:0">' + E(t.driver.firstName) + (t.driver.vehicle && t.driver.vehicle.registration ? " &middot; " + E(t.driver.vehicle.registration) : "") + '</dd>' : "") +
      '<dt class="muted">Fare</dt><dd style="margin:0">' + (t.fare != null ? money(t.fare) : t.estimatedFare != null ? money(t.estimatedFare) + " (estimate)" : "Not available") + '</dd><dt class="muted">Payment</dt><dd style="margin:0">' + E(t.payment.method) + '</dd>' + (t.promo && t.promo.discountGhs ? '<dt class="muted">Promo ' + E(t.promo.code) + '</dt><dd style="margin:0">- ' + money(t.promo.discountGhs) + '</dd><dt class="muted">You paid</dt><dd style="margin:0"><b>' + money(t.payableGhs != null ? t.payableGhs : t.fare) + '</b></dd>' : "") + (t.parcel ? '<dt class="muted">Parcel</dt><dd style="margin:0">' + E(t.parcel.item) + ' to ' + E(t.parcel.receiverName) + '</dd>' : "") + '<dt class="muted">Trip ID</dt><dd style="margin:0" class="small">' + E(t.id) + '</dd>' + (t.rating ? '<dt class="muted">Your rating</dt><dd style="margin:0">' + t.rating.stars + ' / 5</dd>' : "") + '</dl>' +
      (t.status === "scheduled" ? '<button class="btn danger" data-act="cancelscheduled">Cancel scheduled ride</button>' : "") + (t.status === "completed" ? '<button class="btn alt" data-act="receipt">Share receipt</button>' : "") + (t.status === "completed" && !t.rating ? '<button class="btn alt" data-act="ratelater">Rate this trip</button>' : "") + '<button class="btn ghost" data-act="reporttrip">Report a problem with this trip</button></div></section>' }
  function V_help() {
    var ec = S.cfg.emergencyContact, sp = S.cfg.supportPhone;
    return '<section class="scr"><div class="hdr"><h1>Help and safety</h1><p>We are here if something goes wrong.</p></div><div class="sheet">' +
      '<div class="card" style="border-color:#F3C6C0;background:#FFF6F5"><b>In an emergency</b><p class="small" style="margin:4px 0 10px">' + (ec ? "Call the emergency number now. During a trip you can also use the SOS button." : "The emergency number has not been set up yet. Call your local emergency services.") + '</p>' + (ec ? '<a class="btn danger sm" href="tel:' + E(ec) + '">' + ic("phone", 20) + ' Call ' + E(ec) + '</a>' : "") + '</div>' +
      (sp ? '<a class="btn alt sm mt" href="tel:' + E(sp) + '">' + ic("phone", 20) + ' Call support ' + E(sp) + '</a>' : "") +
      '<h3>Report a problem</h3><div class="fld"><label for="rt">What happened?</label><select class="in" id="rt"><option>Complaint</option><option>Lost item</option><option>Other</option></select></div>' +
      '<div class="fld"><label for="rtr">Trip (optional)</label><select class="in" id="rtr"><option value="">No specific trip</option>' + S.trips.slice(0, 15).map(function (t) { return '<option value="' + E(t.id) + '"' + (S.reportTrip === t.id ? " selected" : "") + '>' + E(t.destination) + ' &middot; ' + dt(t.createdAt) + '</option>' }).join("") + '</select></div>' +
      '<div class="fld"><label for="rm">Tell us more</label><textarea class="in" id="rm"></textarea></div><div class="err" id="er" role="alert">' + E(S.msg) + '</div><button class="btn" data-act="report">Send report</button></div>' + nav() + '</section>' }
  function localIso(addMin) { var d = new Date(Date.now() + addMin * 60000 - new Date().getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16) }
  function row(ico, title, sub, attrs) { return '<button class="arow" ' + attrs + '><span class="aic">' + ic(ico, 22) + '</span><span class="atx"><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + ic("chev", 20) + '</button>' }
  function V_profile() {
    var u = S.user || {}, done = S.trips.filter(function (t) { return t.status === "completed" }).length, unread = S.notes.filter(function (n) { return !n.read }).length;
    var ini = u.name ? u.name.trim().charAt(0).toUpperCase() : "";
    return '<section class="scr acct"><div class="abody"><h1 class="atitle">Account</h1><div class="ahead"><div><div class="aname">' + E(u.name || "Add your name") + '</div><div class="small muted">' + E(u.phone || "") + (done ? ' &middot; ' + done + (done === 1 ? " trip" : " trips") : "") + '</div></div><button class="avatar" data-act="sub" data-s="profile" aria-label="Edit profile">' + (ini ? E(ini) : ic("user", 28)) + '</button></div>' +
      '<div class="agroup">' + row("user", "Profile", "", 'data-act="sub" data-s="profile"') + row("card", "Payment", "", 'data-act="sub" data-s="payment"') + row("help", "Support", "", 'data-go="help"') + row("shield", "Safety", "", 'data-act="sub" data-s="safety"') + row("pin", "Saved places", "", 'data-act="sub" data-s="places"') + row("gear", "Settings", "", 'data-act="sub" data-s="settings"') + '</div>' +
      '<div class="agroup">' + row("bell", "Notifications", unread ? unread + " new" : "", 'data-act="notes"') + row("tag", "Promo codes", "Enter a code when you choose a ride", 'data-act="newride"') + '</div></div>' + nav() + '</section>' }
  function V_acct() {
    var u = S.user || {}, k = S.sub, body = "", ttl = "";
    if (k === "profile") { ttl = "Profile"; body = '<div class="fld"><label for="nm">Name</label><input class="in" id="nm" value="' + E(u.name || "") + '" autocomplete="name"></div><div class="fld"><label for="em">Email (optional)</label><input class="in" id="em" type="email" value="' + E(u.email || "") + '" autocomplete="email"></div><div class="fld"><label>Phone</label><input class="in" value="' + E(u.phone || "") + '" disabled></div><div class="err" id="er" role="alert">' + E(S.msg) + '</div><button class="btn" data-act="saveprofile">Save</button>' }
    if (k === "payment") { ttl = "Payment"; body = S.cfg.paymentMethods.map(function (m) { return '<div class="card" style="margin-bottom:10px"><b>' + E(m === "cash" ? "Cash to driver" : m) + '</b><p class="small muted" style="margin:4px 0 0">' + (m === "cash" ? "Pay the driver at the end of the trip." : "Choose it on the fare screen when you request a ride.") + '</p></div>' }).join("") + '<p class="small muted">The fare is shown before you request, and your promo code discount is taken off at the end of the trip.</p>' }
    if (k === "safety") { ttl = "Safety"; body = '<div class="card" style="margin-bottom:10px"><b>SOS button</b><p class="small muted" style="margin:4px 0 0">During a trip, tap SOS to alert the Best Ride control centre with your trip and location.</p></div><div class="card" style="margin-bottom:10px"><b>Share your trip</b><p class="small muted" style="margin:4px 0 0">Send a live link to someone you trust from the trip screen.</p></div>' + (S.cfg.emergencyContact ? '<a class="btn danger" href="tel:' + E(S.cfg.emergencyContact) + '" style="text-decoration:none">Call ' + E(S.cfg.emergencyContact) + '</a>' : "") }
    if (k === "places") { ttl = "Saved places"; var pl = u.places || []; body = (pl.length ? pl.map(function (p, i) { return '<div class="card row" style="margin-bottom:10px"><span class="aic">' + ic("pin", 22) + '</span><span class="atx"><b>' + E(p.name) + '</b><small>' + E(p.label) + '</small></span><button class="btn alt sm" style="width:auto;margin:0" data-act="rmplace" data-i="' + i + '">Remove</button></div>' }).join("") : '<p class="muted">No saved places yet.</p>') + '<p class="small muted">Save Home and Work from the ride screen to book in one tap.</p>' }
    if (k === "settings") { ttl = "Settings"; body = '<button class="btn ghost" data-act="notes">Notifications</button><button class="btn ghost" data-act="logout">Sign out</button>' }
    return '<section class="scr"><div class="hdr">' + back("profile") + '<h1 style="margin-top:8px">' + ttl + '</h1></div><div class="sheet">' + body + '</div></section>' }
  function V_notes() {
    return '<section class="scr"><div class="hdr">' + back("home") + '<h1 style="margin-top:8px">Notifications</h1></div><div class="sheet">' + (S.notes.length ? S.notes.map(function (n) { return '<div class="card" style="margin-bottom:10px"><b>' + E(n.subject) + '</b><p class="small" style="margin:4px 0">' + E(n.body || n.message || "") + '</p><span class="small muted">' + dt(n.at || n.createdAt) + '</span></div>' }).join("") : '<p class="muted center">Nothing yet.</p>') + '</div></section>' }
  function M_sos() { return '<div class="modal"><div><h2>Send an emergency alert?</h2><p class="small muted">We alert the Best Ride control centre with your trip and location.' + (S.cfg.emergencyContact ? ' You can also call ' + E(S.cfg.emergencyContact) + '.' : '') + '</p><button class="btn danger" data-act="sosgo">Send emergency alert</button>' + (S.cfg.emergencyContact ? '<a class="btn alt" href="tel:' + E(S.cfg.emergencyContact) + '" style="text-decoration:none">Call ' + E(S.cfg.emergencyContact) + '</a>' : "") + '<button class="btn ghost" data-act="closemodal">Cancel</button></div></div>' }
  function M_sent() { return '<div class="modal"><div><h2>Alert sent</h2><p>The Best Ride control centre has been told. Stay on this screen.' + (S.cfg.emergencyContact ? ' If you are in danger, call <b>' + E(S.cfg.emergencyContact) + '</b> now.' : "") + '</p>' + (S.cfg.emergencyContact ? '<a class="btn danger" href="tel:' + E(S.cfg.emergencyContact) + '" style="text-decoration:none">Call ' + E(S.cfg.emergencyContact) + '</a>' : "") + '<button class="btn ghost" data-act="closemodal">Close</button></div></div>' }
  function M_cancel() { return '<div class="modal"><div><h2>Cancel this ride?</h2><p class="small muted">' + (S.trip && S.trip.cancellationFee ? "Your driver is already on the way, so a cancellation fee of " + money(S.trip.cancellationFee) + " applies." : "Your driver will be told.") + '</p><button class="btn danger" data-act="cancelgo">Yes, cancel ride</button><button class="btn ghost" data-act="closemodal">Keep ride</button></div></div>' }

  function dt(s) { return s ? new Date(s).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "" }
  function ago(s) { var m = Math.max(1, Math.round((Date.now() - new Date(s)) / 60000)); return m + " min ago" }
  var VIEWS = { chat: V_chat, book: V_book, welcome: V_welcome, phone: V_phone, code: V_code, home: V_home, options: V_options, searching: V_searching, driver: V_driver, trip: V_trip, done: V_done, trips: V_trips, tripdetail: V_tripdetail, help: V_help, profile: V_profile, acct: V_acct, notes: V_notes };
  function render() {
    var keep = S.offline ? root.querySelector(".banner.bad") : null;
    root.innerHTML = VIEWS[S.screen]() + (S.modal === "sos" ? M_sos() : S.modal === "sent" ? M_sent() : S.modal === "cancel" ? M_cancel() : "");
    banner(); afterRender();
  }
  function afterRender() {
    var m = $("#map"); if (!m) return; var t = S.trip, pins = [], route = null;
    if (S.screen === "book") { if (S.pickup && S.pickup.lat != null) pins.push({ lat: S.pickup.lat, lng: S.pickup.lng, kind: "pickup" }); if (S.dest && S.dest.lat != null) pins.push({ lat: S.dest.lat, lng: S.dest.lng, kind: "dest" }); if (!pins.length && S.me) pins.push(S.me) }
    if (S.screen === "options") { pins = [{ lat: S.pickup.lat, lng: S.pickup.lng, kind: "pickup" }, { lat: S.dest.lat, lng: S.dest.lng, kind: "dest" }]; route = [[S.pickup.lat, S.pickup.lng], [S.dest.lat, S.dest.lng]] }
    if (t && (S.screen === "driver" || S.screen === "trip")) {
      if (t.pickupCoords) pins.push({ lat: t.pickupCoords.lat, lng: t.pickupCoords.lng, kind: "pickup" }); if (t.destCoords) pins.push({ lat: t.destCoords.lat, lng: t.destCoords.lng, kind: "dest" });
      if (t.driverLocation && !t.driverLocation.stale) pins.push({ lat: t.driverLocation.lat, lng: t.driverLocation.lng, kind: "car" });
      if (S.screen === "trip" && t.pickupCoords && t.destCoords) route = [[t.pickupCoords.lat, t.pickupCoords.lng], [t.destCoords.lat, t.destCoords.lng]];
    }
    BRMap.draw(m, { pins: pins, route: route, center: S.cfg.mapCenter, tileUrl: S.cfg.tileUrl, attribution: S.cfg.tileAttribution, tiles: !window.BR_DEMO });
  }

  // ---------- trip following ----------
  function screenFor(t) { return { requested: "searching", assigned: "driver", arrived: "driver", started: "trip", completed: "done" }[t.status] }
  function applyTrip(t) {
    var old = S.trip; S.trip = t;
    if (ACTIVE.indexOf(t.status) > -1) {
      var s = screenFor(t); if (S.screen === "chat") { /* stay in the conversation */ } else if (S.screen !== s || !old || old.status !== t.status || JSON.stringify(old.driverLocation) !== JSON.stringify(t.driverLocation)) { S.screen = s; S.tab = "home"; var mod = S.modal; render() }
      startPoll();
    } else {
      stopPoll();
      if (t.status === "completed") { S.stars = 0; S.screen = "done"; S.modal = null; render() }
      else if (t.status === "cancelled") { S.trip = null; S.modal = null; go("home"); toast("The ride was cancelled."); loadTrips() }
    }
  }
  function startPoll() { if (poll) return; poll = setInterval(async function () { if (!S.trip) return stopPoll(); try { var r = await call("GET", "/trips/" + S.trip.id); applyTrip(r.trip) } catch (e) {} }, 4000) }
  function stopPoll() { clearInterval(poll); poll = null }
  async function loadTrips() { try { S.trips = (await call("GET", "/trips/me")).trips } catch (e) {} }
  async function loadNotes() { try { S.notes = (await call("GET", "/notifications")).notifications || [] } catch (e) {} }
  async function enter() {
    S.tab = "home"; await loadTrips(); await loadNotes();
    var a = S.trips.filter(function (t) { return ACTIVE.indexOf(t.status) > -1 })[0];
    if (a) applyTrip(a); else go("home");
  }

  // ---------- actions ----------
  var A = {
    start: function () { go("phone") },
    newride: function () { S.tab = "home"; go("book") },
    sendcode: async function () {
      var el = $("#ph"); if (el) S.phone = el.value; S.msg = "";
      try { var r = await call("POST", "/auth/otp/request", { phone: S.phone, purpose: "passenger" }); S.sent = r.devCode || null; go("code") } catch (e) { S.msg = e.message; if (S.screen === "phone") $("#er").textContent = e.message; else toast(e.message) }
    },
    verify: async function () {
      try { var r = await call("POST", "/auth/otp/verify", { phone: S.phone, code: $("#cd").value }); BRAPI.token.set(r.token); var me = await call("GET", "/me"); S.user = me.user; await enter() } catch (e) { $("#er").textContent = e.message }
    },
    locate: function () {
      if (!navigator.geolocation) return ($("#er").textContent = "Your device cannot share its location. Type your pickup instead.");
      $("#er").textContent = "Finding you...";
      navigator.geolocation.getCurrentPosition(async function (p) {
        var lat = p.coords.latitude, lng = p.coords.longitude, label = "Current location";
        try { label = (await call("GET", "/reverse?lat=" + lat + "&lng=" + lng)).label || label } catch (e) {}
        S.pickup = { label: label, lat: lat, lng: lng }; S.me = { lat: lat, lng: lng, kind: "me" }; render();
      }, function () { var e = $("#er"); if (e) e.textContent = "We could not get your location. Allow location access or type your pickup." }, { enableHighAccuracy: true, timeout: 10000 });
    },
    options: async function () {
      S.msg = ""; var b = $('[data-act="options"]'); if (b) b.disabled = true;
      try { S.est = await call("POST", "/trips/estimate", { pickupLat: S.pickup.lat, pickupLng: S.pickup.lng, destLat: S.dest.lat, destLng: S.dest.lng, promo: S.promo || undefined });
        var av = S.est.options.filter(function (o) { return o.available > 0 })[0]; if (!S.est.options.some(function (o) { return o.type === S.type && o.available > 0 }) && av) S.type = av.type; go("options") }
      catch (e) { S.msg = e.message; if (S.screen === "book") render(); else toast(e.message) }
    },
    applypromo: async function () {
      var el = $("#promo"); S.promo = (el && el.value || "").trim().toUpperCase(); S.msg = "";
      try { S.est = await call("POST", "/trips/estimate", { pickupLat: S.pickup.lat, pickupLng: S.pickup.lng, destLat: S.dest.lat, destLng: S.dest.lng, promo: S.promo || undefined }); render() } catch (e) { toast(e.message) }
    },
    request: async function () {
      if (S.when === "later" && !S.whenAt) { $("#er").textContent = "Choose the pickup date and time."; return }
      if (S.type === "Moto" && !(S.parcel.item.trim() && S.parcel.receiverName.trim() && S.parcel.receiverPhone.trim())) { $("#er").textContent = "Add what you are sending and the receiver's name and phone."; return }
      var b = $('[data-act="request"]'); b.disabled = true;
      try { var r = await call("POST", "/trips", { pickup: S.pickup.label, destination: S.dest.label, type: S.type, paymentMethod: S.pay, promo: S.est && S.est.promo && S.est.promo.valid ? S.promo : undefined, pickupLat: S.pickup.lat, pickupLng: S.pickup.lng, destLat: S.dest.lat, destLng: S.dest.lng, parcel: S.type === "Moto" ? S.parcel : undefined, scheduledFor: S.when === "later" ? new Date(S.whenAt).toISOString() : undefined }); if (r.trip.status === "scheduled") { S.when = "now"; S.whenAt = ""; S.tab = "trips"; await loadTrips(); go("trips"); toast("Scheduled for " + dt(r.trip.scheduledFor)); return } applyTrip(r.trip) }
      catch (e) { b.disabled = false; $("#er").textContent = e.message }
    },
    share: async function () {
      try { var r = await call("POST", "/trips/" + S.trip.id + "/share"); var txt = "Follow my Best Ride trip: " + r.url;
        if (navigator.share) { try { await navigator.share({ title: "My Best Ride trip", text: "Follow my trip live.", url: r.url }) } catch (e) {} }
        else if (navigator.clipboard) { await navigator.clipboard.writeText(txt); toast("Link copied. Paste it in a message.") } else prompt("Copy this link", r.url) } catch (e) { toast(e.message) }
    },
    saveplace: async function (el) {
      var n = el.dataset.name, list = ((S.user.places) || []).filter(function (p) { return p.name !== n }).concat({ name: n, label: S.dest.label, lat: S.dest.lat, lng: S.dest.lng });
      try { var r = await call("PATCH", "/me/profile", { places: list }); S.user.places = r.user.places; render(); toast(n + " saved") } catch (e) { toast(e.message) }
    },
    cancel: function () { S.modal = "cancel"; render() },
    cancelgo: async function () { try { var r = await call("POST", "/trips/" + S.trip.id + "/cancel"); S.modal = null; applyTrip(r.trip) } catch (e) { S.modal = null; render(); toast(e.message) } },
    closemodal: function () { S.modal = null; render() },
    sos: function () { S.modal = "sos"; render() },
    sosgo: async function () {
      var body = {}, send = async function () { try { await call("POST", "/trips/" + S.trip.id + "/sos", body); S.modal = "sent" } catch (e) { toast(e.message); S.modal = null } render() };
      if (navigator.geolocation) navigator.geolocation.getCurrentPosition(function (p) { body = { lat: p.coords.latitude, lng: p.coords.longitude }; send() }, send, { timeout: 4000 }); else send();
    },
    rate: async function () {
      if (!S.stars) return ($("#er").textContent = "Choose a star rating first.");
      try { var r = await call("POST", "/trips/" + S.trip.id + "/rate", { stars: S.stars, comment: $("#cm").value }); S.trip = r.trip; render(); toast("Thanks for your feedback.") } catch (e) { $("#er").textContent = e.message }
    },
    finish: async function () { S.trip = null; S.pickup = null; S.dest = null; S.est = null; S.promo = ""; S.results = []; await loadTrips(); go("home") },
    ratelater: function () { S.trip = S.sel; S.stars = 0; go("done") },
    reporttrip: function () { S.reportTrip = S.sel.id; S.tab = "help"; go("help") },
    report: async function () {
      try { await call("POST", "/reports", { type: $("#rt").value, tripId: $("#rtr").value || undefined, message: $("#rm").value }); $("#rm").value = ""; S.reportTrip = ""; toast("Report sent. Our team will follow up.") } catch (e) { $("#er").textContent = e.message }
    },
    saveprofile: async function () { try { var r = await call("PATCH", "/me/profile", { name: $("#nm").value, email: $("#em").value }); S.user = Object.assign(S.user, r.user); toast("Saved") } catch (e) { $("#er").textContent = e.message } },
    notes: async function () { S.screen = "notes"; render(); try { await call("POST", "/notifications/read"); await loadNotes(); S.notes.forEach(function (n) { n.read = true }) } catch (e) {} },
    chat: function () { S.chat = []; go("chat"); loadChat(); clearInterval(chatT); chatT = setInterval(function () { if (S.screen !== "chat") return clearInterval(chatT); loadChat() }, 3000) },
    chatback: function () { clearInterval(chatT); S.screen = screenFor(S.trip); render() },
    chatsend: async function () { var i = $("#mtx"), v = i.value.trim(); if (!v) return; i.value = ""; try { await call("POST", "/trips/" + S.trip.id + "/messages", { text: v }); loadChat() } catch (e) { $("#er").textContent = e.message; i.value = v } },
    cancelscheduled: async function () { try { var r = await call("POST", "/trips/" + S.sel.id + "/cancel"); await loadTrips(); go("trips"); toast("Scheduled ride cancelled") } catch (e) { toast(e.message) } },
    receipt: async function () {
      var t = S.sel, paid = t.payableGhs != null ? t.payableGhs : t.fare;
      var txt = ["Best Ride receipt", "Trip " + t.id, dt(t.createdAt), "From: " + t.pickup, "To: " + t.destination, t.type + (t.distanceKm != null ? " - " + t.distanceKm + " km" : ""), t.driver ? "Driver: " + t.driver.firstName + (t.driver.vehicle && t.driver.vehicle.registration ? " (" + t.driver.vehicle.registration + ")" : "") : "", "Fare: " + money(t.fare), t.promo && t.promo.discountGhs ? "Promo " + t.promo.code + ": -" + money(t.promo.discountGhs) : "", "Paid: " + money(paid) + " (" + t.payment.method + ")"].filter(Boolean).join("\n");
      try { if (navigator.share) await navigator.share({ title: "Best Ride receipt", text: txt }); else if (navigator.clipboard) { await navigator.clipboard.writeText(txt); toast("Receipt copied") } else prompt("Copy your receipt", txt) } catch (e) {}
    },
    sub: function (el) { go("acct", { sub: el.dataset.s }) },
    rmplace: async function (el) { var list = (S.user.places || []).filter(function (p, i) { return i !== +el.dataset.i }); try { var r = await call("PATCH", "/me/profile", { places: list }); S.user.places = r.user.places; render(); toast("Removed") } catch (e) { toast(e.message) } },
    logout: async function () { try { await call("POST", "/auth/logout") } catch (e) {} signedOut() }
  };
  root.addEventListener("click", function (e) {
    var t = e.target.closest("[data-slide],[data-qtype],[data-act],[data-go],[data-tab],[data-type],[data-star],[data-trip],[data-pick],[data-place]"); if (!t || t.disabled) return;
    if (t.dataset.slide) { S.slide = +t.dataset.slide; return render() }
    if (t.dataset.qtype) { S.type = t.dataset.qtype; return go("book") }
    if (t.dataset.act) return A[t.dataset.act](t);
    if (t.dataset.go) return go(t.dataset.go);
    if (t.dataset.tab) { S.tab = t.dataset.tab; if (S.trip && ACTIVE.indexOf(S.trip.status) > -1 && t.dataset.tab === "home") return applyTrip(S.trip); if (S.tab === "trips") loadTrips().then(function () { go("trips") }); else go(S.tab); return }
    if (t.dataset.type) { S.type = t.dataset.type; return render() }
    if (t.dataset.star) { S.stars = +t.dataset.star; var c = $("#cm"), v = c && c.value; render(); if (v) $("#cm").value = v; return }
    if (t.dataset.trip) { S.sel = S.trips.filter(function (x) { return x.id === t.dataset.trip })[0]; return go("tripdetail") }
    if (t.dataset.place != null) { var pl = S.user.places[+t.dataset.place]; S.dest = { label: pl.label, lat: pl.lat, lng: pl.lng }; return go("book") }
    if (t.dataset.pick != null) { var r = S.results[+t.dataset.pick]; S[S.field] = { label: r.label, lat: r.lat, lng: r.lng }; S.results = []; return render() }
  });
  root.addEventListener("change", function (e) { if (e.target.id === "pay") S.pay = e.target.value });
  root.addEventListener("change", function (e) { if (e.target.id === "when") { S.when = e.target.value; render() } if (e.target.id === "whenat") S.whenAt = e.target.value });
  root.addEventListener("input", function (e) { var k = e.target.dataset && e.target.dataset.parcel; if (k) S.parcel[k] = e.target.value });
  root.addEventListener("focusin", function (e) { if (e.target.dataset && e.target.dataset.field) { S.field = e.target.dataset.field; if (e.target.value.length > 2) search(e.target.value) } });
  root.addEventListener("input", function (e) {
    var f = e.target.dataset && e.target.dataset.field; if (!f) return; S.field = f; S[f] = { label: e.target.value, lat: null }; var b = $('[data-act="options"]'); if (b) b.disabled = true;
    clearTimeout(tmr); tmr = setTimeout(function () { search(e.target.value) }, 350);
  });
  async function search(q) {
    var res = $("#res"); if (!res) return; if (q.trim().length < 3) { S.results = []; res.innerHTML = ""; return }
    try { S.results = (await call("GET", "/geocode?q=" + encodeURIComponent(q))).results || []; res = $("#res"); if (!res) return;
      res.innerHTML = S.results.length ? S.results.map(function (r, i) { return '<li><button data-pick="' + i + '">' + ic("pin", 20) + '<span>' + E(r.label) + '</span></button></li>' }).join("") : '<li class="small muted" style="padding:10px 0">No places found. Try a landmark or a different spelling.</li>' } catch (e) {}
  }
  window.addEventListener("online", function () { S.offline = false; banner() }); window.addEventListener("offline", function () { S.offline = true; banner() });

  (async function boot() {
    render();
    try { S.cfg = Object.assign(S.cfg, await call("GET", "/config")) } catch (e) {}
    if (BRAPI.token.get()) { try { S.user = (await call("GET", "/me")).user; await enter() } catch (e) { if (e.status === 401) { BRAPI.token.set(null); go("welcome") } } }
  })();
  window.BRPassenger = { S: S };
})();
