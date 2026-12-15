// SNAKE ADVENTURE — definição dos 10 mundos/fases.
// Grade 16x16. A cobrinha nasce na linha y=8 (cabeça em x=5, andando
// para a direita), por isso nenhum obstáculo fica nessa linha.
// Este arquivo também pode ser lido pelo Node (tools/check-levels.js),
// que verifica com BFS se todas as casas livres são alcançáveis.
(function (root) {
  "use strict";
  var GRID = 16;
  var SPAWN = [ {x:5,y:8}, {x:4,y:8}, {x:3,y:8} ];

  // speed = milissegundos por passo no início da fase (menor = mais rápido)
  var LEVELS = [
    { id:1, name:"Jardim das Maçãs", target:5, speed:230, emoji:"🌻🍎",
      obstacleEmoji:"🌳", sky:"#8fe3ff", groundA:"#8be15d", groundB:"#7ad44e",
      accent:"#ff5d8f", decor:["🌸","🌼","🦋","☁️"],
      obstacles:[] },
    { id:2, name:"Floresta Encantada", target:7, speed:210, emoji:"🌲🍄",
      obstacleEmoji:"🌲", sky:"#7fd8c9", groundA:"#5fbf77", groundB:"#4fae66",
      accent:"#ffd93d", decor:["🍄","✨","🌿","🦉"],
      obstacles:[[3,3],[12,3],[3,12],[12,12]] },
    { id:3, name:"Mundo das Frutas", target:10, speed:195, emoji:"🍓🍇",
      obstacleEmoji:"🍉", sky:"#ffd6f2", groundA:"#ffb3d9", groundB:"#ffa3cf",
      accent:"#ff5964", decor:["🍓","🍇","🍊","🍋"],
      obstacles:[[4,4],[11,4],[4,11],[11,11],[7,3],[8,12]] },
    { id:4, name:"Floresta dos Desafios", target:12, speed:182, emoji:"🪵🌳",
      obstacleEmoji:"🪵", sky:"#a8e6a1", groundA:"#4e9e57", groundB:"#438c4c",
      accent:"#ffb347", decor:["🍃","🌰","🦔","🌿"],
      obstacles:[[5,2],[5,3],[5,4],[5,5],[10,10],[10,11],[10,12],[10,13],[3,11],[12,4]] },
    { id:5, name:"Vale do Arco-Íris", target:15, speed:170, emoji:"🌈☁️",
      obstacleEmoji:"☁️", sky:"#b3e5fc", groundA:"#c5a3ff", groundB:"#b58ff5",
      accent:"#ff5d8f", decor:["🌈","⭐","☁️","🦄"],
      obstacles:[[3,3],[4,4],[12,3],[11,4],[3,12],[4,11],[12,12],[11,11],[7,6],[8,9]] },
    { id:6, name:"Mundo do Gelo", target:17, speed:160, emoji:"❄️🧊",
      obstacleEmoji:"🧊", sky:"#dff6ff", groundA:"#bfeaff", groundB:"#a8dcf7",
      accent:"#3aa7e0", decor:["❄️","⛄","🐧","✨"],
      obstacles:[[3,4],[4,4],[11,4],[12,4],[3,11],[4,11],[11,11],[12,11],[7,2],[8,13],[7,13],[8,2]] },
    { id:7, name:"Deserto Misterioso", target:20, speed:150, emoji:"🏜️🌵",
      obstacleEmoji:"🌵", sky:"#ffe3a3", groundA:"#f7cf6b", groundB:"#f0bf4f",
      accent:"#ff7b39", decor:["☀️","🐪","🏺","⭐"],
      obstacles:[[5,1],[5,2],[5,3],[5,4],[5,5],[10,10],[10,11],[10,12],[10,13],[10,14],[2,12],[13,3],[13,12],[2,3]] },
    { id:8, name:"Caverna dos Cristais", target:22, speed:142, emoji:"💎🔮",
      obstacleEmoji:"💎", sky:"#3b2d5c", groundA:"#5a4785", groundB:"#4e3d75",
      accent:"#ff7ad9", decor:["💎","✨","🔮","🦇"],
      obstacles:[[4,4],[5,4],[6,4],[9,4],[10,4],[11,4],
                 [4,11],[5,11],[6,11],[9,11],[10,11],[11,11],
                 [4,6],[11,9],[7,2],[8,13]] },
    { id:9, name:"Cidade Futurista", target:25, speed:134, emoji:"🌆🤖",
      obstacleEmoji:"🔷", sky:"#141b3d", groundA:"#232a52", groundB:"#1c2245",
      accent:"#37f2c8", decor:["⭐","🚀","🛸","💜"],
      obstacles:[[2,4],[3,4],[4,4],[5,4],[6,4],[9,11],[10,11],[11,11],[12,11],[13,11],
                 [9,4],[10,4],[12,4],[3,11],[5,11],[7,6],[8,9],[13,7],[2,9]] },
    { id:10, name:"O Grande Desafio", target:30, speed:126, emoji:"🏆👑",
      obstacleEmoji:"⭐", sky:"#5c2d91", groundA:"#7b4bb5", groundB:"#6a3ea3",
      accent:"#ffd93d", decor:["🏆","👑","🎉","🌈"],
      obstacles:[[3,3],[4,3],[11,3],[12,3],[3,12],[4,12],[11,12],[12,12],
                 [7,4],[8,4],[7,11],[8,11],[5,6],[10,9],[5,9],[10,6],
                 [2,6],[13,9],[7,2],[8,13],[2,10],[13,5]] }
  ];

  var SKINS = [
    { id:"verde",    name:"Verde Clássica", price:0,   colors:["#57cc4a","#4cbf42"], dark:"#128a43" },
    { id:"azul",     name:"Azul",           price:30,  colors:["#5cc8ff","#2f9be8"], dark:"#1565c0" },
    { id:"rosa",     name:"Rosa",           price:50,  colors:["#ff9ecb","#ff6fae"], dark:"#c2185b" },
    { id:"amarela",  name:"Amarela",        price:70,  colors:["#ffe45c","#ffc93d"], dark:"#e08a00" },
    { id:"arcoiris", name:"Arco-Íris",      price:150, colors:["#ff5964","#ffb347","#ffe45c","#5fbf3f","#2f9be8","#b58ff5"], dark:"#6a3ea3" },
    { id:"dourada",  name:"Dourada",        price:250, colors:["#ffd93d","#f5b301"], dark:"#9a6a00" }
  ];

  var api = { GRID: GRID, SPAWN: SPAWN, LEVELS: LEVELS, SKINS: SKINS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.SNAKE_DATA = api;
})(typeof window !== "undefined" ? window : globalThis);
