// Verifica os 10 cenários: sem obstáculos duplicados, posição inicial
// livre e todas as casas livres alcançáveis (BFS a partir da cabeça).
// Uso: node tools/check-levels.js
"use strict";
const { GRID, SPAWN, LEVELS } = require("../www/js/levels.js");
let failures = 0;

for (const level of LEVELS) {
  const seen = new Set();
  const problems = [];
  for (const [x, y] of level.obstacles) {
    const key = x + "," + y;
    if (seen.has(key)) problems.push("obstáculo duplicado em " + key);
    seen.add(key);
    if (x < 0 || y < 0 || x >= GRID || y >= GRID) problems.push("obstáculo fora da grade em " + key);
    if (y === SPAWN[0].y) problems.push("obstáculo na linha de nascimento em " + key);
  }
  for (const s of SPAWN) {
    if (seen.has(s.x + "," + s.y)) problems.push("nascimento bloqueado em " + s.x + "," + s.y);
  }
  // BFS a partir da cabeça, ignorando o corpo (que se move)
  const visited = new Set([SPAWN[0].x + "," + SPAWN[0].y]);
  const queue = [SPAWN[0]];
  while (queue.length) {
    const { x, y } = queue.shift();
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy, key = nx + "," + ny;
      if (nx < 0 || ny < 0 || nx >= GRID || ny >= GRID) continue;
      if (seen.has(key) || visited.has(key)) continue;
      visited.add(key);
      queue.push({ x: nx, y: ny });
    }
  }
  const freeCells = GRID * GRID - seen.size;
  if (visited.size !== freeCells) {
    problems.push(`casas livres inalcançáveis: ${freeCells - visited.size} de ${freeCells}`);
  }
  if (problems.length) {
    failures++;
    console.log(`❌ Fase ${level.id} ${level.name}: ${problems.join("; ")}`);
  } else {
    console.log(`✅ Fase ${level.id} ${level.name}: ${level.obstacles.length} obstáculos, ${freeCells} casas livres, todas alcançáveis`);
  }
}
if (failures) { console.error(failures + " fase(s) com problema"); process.exit(1); }
console.log("Todas as 10 fases são jogáveis. 🐍");
