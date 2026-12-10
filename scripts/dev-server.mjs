// Local run: serves ./public and answers /api/* with the shared backend from the website project (default ../best-ride-website).
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { pathToFileURL } from "node:url";
const backend = path.resolve(process.env.BR_BACKEND_DIR || "../best-ride-website");
process.env.JWT_SECRET ||= "local-dev-secret-local-dev-secret-0000";
process.env.DOC_ENCRYPTION_KEY ||= crypto.createHash("sha256").update("local-dev").digest("base64");
process.env.OTP_DEV_ECHO ||= "true";
const { default: api } = await import(pathToFileURL(path.join(backend, "netlify/functions/api.mjs")).href);
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };
const port = Number(process.env.PORT || 8890);
http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname.startsWith("/api/")) {
      const chunks = []; for await (const c of req) chunks.push(c);
      const r = await api(new Request(url, { method: req.method, headers: req.headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks), duplex: "half" }), { ip: req.socket.remoteAddress });
      const headers = {}; r.headers.forEach((v, k) => { if (k !== "set-cookie") headers[k] = v; }); const sc = r.headers.getSetCookie?.(); if (sc?.length) headers["set-cookie"] = sc;
      res.writeHead(r.status, headers); return res.end(Buffer.from(await r.arrayBuffer()));
    }
    const f = url.pathname.endsWith("/") ? url.pathname + "index.html" : url.pathname;
    const data = await readFile(path.join("public", path.normalize(f).replace(/^(\.\.[/\\])+/, "")));
    res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); res.end(data);
  } catch (e) { res.writeHead(404); res.end("Not found"); }
}).listen(port, () => console.log(`Best Ride Passenger App on http://localhost:${port}  (API from ${backend})`));
