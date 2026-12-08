const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const USER = process.env.SITE_USER;
const PASS = process.env.SITE_PASSWORD;
const PORT = process.env.PORT || 8080;

if (!USER || !PASS) {
  console.error("SITE_USER and SITE_PASSWORD must be set");
  process.exit(1);
}

const sha = (s) => crypto.createHash("sha256").update(s).digest();
const safeEq = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));

http
  .createServer((req, res) => {
    const m = /^Basic (.+)$/.exec(req.headers.authorization || "");
    const [u, ...p] = m ? Buffer.from(m[1], "base64").toString().split(":") : [""];
    if (!m || !(safeEq(u, USER) & safeEq(p.join(":"), PASS))) {
      res.writeHead(401, { "WWW-Authenticate": 'Basic realm="Farm Advisor"' });
      return res.end("Authentication required");
    }
    fs.readFile(path.join(__dirname, "index.html"), (err, data) => {
      if (err) { res.writeHead(500); return res.end("error"); }
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(data);
    });
  })
  .listen(PORT, "0.0.0.0");
