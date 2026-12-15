// Servidor estático simples para testar o jogo no navegador: npm start
const http = require("http");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "www");
const types = {".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".json":"application/json",".svg":"image/svg+xml",".png":"image/png"};
const port = process.env.PORT || 8080;
http.createServer((req, res) => {
  let url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/") url = "/index.html";
  const file = path.normalize(path.join(root, url));
  if (!file.startsWith(root)) { res.writeHead(403); return res.end("Forbidden"); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, {"Content-Type": types[path.extname(file)] || "application/octet-stream"});
    res.end(data);
  });
}).listen(port, () => console.log("Snake Adventure em http://localhost:" + port));
