// SNAKE ADVENTURE — jogo completo em HTML/CSS/JS puro (offline).
// Progresso salvo em localStorage neste aparelho.
(function () {
  "use strict";
  var DATA = window.SNAKE_DATA, GRID = DATA.GRID, LEVELS = DATA.LEVELS, SKINS = DATA.SKINS;
  var Audio_ = window.SnakeAudio;
  var SAVE_KEY = "snakeAdventureProgressV1";

  /* ---------------- progresso ---------------- */
  function defaultProgress() {
    return { unlocked: 1, completed: [], stars: {}, best: {}, coins: 0,
             skin: "verde", ownedSkins: ["verde"], sound: true, record: 0 };
  }
  function loadProgress() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultProgress();
      var p = JSON.parse(raw), d = defaultProgress();
      for (var k in d) if (p[k] === undefined) p[k] = d[k];
      return p;
    } catch (e) { return defaultProgress(); }
  }
  var progress = loadProgress();
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch (e) {}
  }
  function totalStars() {
    return LEVELS.reduce(function (s, l) { return s + (progress.stars[l.id] || 0); }, 0);
  }
  function skin() {
    return SKINS.filter(function (s) { return s.id === progress.skin; })[0] || SKINS[0];
  }

  /* ---------------- elementos ---------------- */
  function $(id) { return document.getElementById(id); }
  var screens = { home: $("screen-home"), map: $("screen-map"), how: $("screen-how"),
                  records: $("screen-records"), shop: $("screen-shop"), game: $("screen-game") };
  var canvas = $("board"), ctx = canvas.getContext("2d");
  var CELL = canvas.width / GRID;

  function show(name) {
    if (name !== "game") Audio_.stopMusic();   // saiu da tela do jogo: a música para
    Object.keys(screens).forEach(function (k) { screens[k].classList.toggle("active", k === name); });
    window.scrollTo(0, 0);
    if (name === "home") renderHome();
    if (name === "map") renderMap();
    if (name === "records") renderRecords();
    if (name === "shop") renderShop();
  }

  /* ---------------- sobreposição / confetes / toast ---------------- */
  var overlay = $("overlay"), overlayCard = $("overlay-card");
  function showOverlay(html) { overlayCard.innerHTML = html; overlay.hidden = false; }
  function hideOverlay() { overlay.hidden = true; overlayCard.innerHTML = ""; }
  function starsHtml(n) {
    var out = "";
    for (var i = 1; i <= 3; i++) out += '<span class="' + (i <= n ? "star-on" : "star-off") + '">⭐</span>';
    return '<div class="overlay-stars">' + out + "</div>";
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $("toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 1800);
  }
  function confetti() {
    var c = $("confetti"), g = c.getContext("2d");
    c.width = innerWidth; c.height = innerHeight; c.hidden = false;
    var colors = ["#ff5964","#ffd93d","#51cf66","#4dabf7","#ff8fab","#9775fa","#ffb347"];
    var parts = [];
    for (var i = 0; i < 160; i++) parts.push({
      x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.4,
      w: 7 + Math.random() * 7, h: 10 + Math.random() * 8,
      vy: 2.4 + Math.random() * 3.4, vx: -1.6 + Math.random() * 3.2,
      rot: Math.random() * Math.PI, vr: -0.12 + Math.random() * 0.24,
      color: colors[i % colors.length]
    });
    var start = performance.now();
    (function frame(now) {
      g.clearRect(0, 0, c.width, c.height);
      parts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        g.save(); g.translate(p.x, p.y); g.rotate(p.rot);
        g.fillStyle = p.color; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
      });
      if (now - start < 3000) requestAnimationFrame(frame);
      else { c.hidden = true; g.clearRect(0, 0, c.width, c.height); }
    })(start);
  }

  /* ---------------- telas de menu ---------------- */
  function renderHome() {
    $("home-stars").textContent = totalStars();
    $("home-coins").textContent = progress.coins;
    $("home-record").textContent = progress.record;
    updateSoundButtons();
  }
  function updateSoundButtons() {
    $("btn-sound-home").textContent = progress.sound ? "🔊 SOM: LIGADO" : "🔇 SOM: DESLIGADO";
  }
  function syncCoins() {
    document.querySelectorAll(".coins-now").forEach(function (el) { el.textContent = progress.coins; });
  }

  function renderMap() {
    syncCoins();
    var done = progress.completed.length;
    $("map-progress-fill").style.width = (done / LEVELS.length * 100) + "%";
    $("map-progress-text").textContent =
      done + " de 10 mundos concluídos · ⭐ " + totalStars() + "/30";
    var trail = $("map-trail"); trail.innerHTML = "";
    LEVELS.forEach(function (level) {
      var locked = level.id > progress.unlocked;
      var finished = progress.completed.indexOf(level.id) !== -1;
      var stars = progress.stars[level.id] || 0;
      var node = document.createElement("div"); node.className = "world-node";
      var btn = document.createElement("button");
      btn.className = "world-card" + (locked ? " locked" : "");
      btn.style.background = "linear-gradient(135deg," + level.sky + "," + level.groundA + ")";
      btn.innerHTML =
        '<span class="world-thumb">' + (locked ? "🔒" : level.emoji) + "</span>" +
        '<span class="world-info"><b>' + level.id + ". " + level.name + "</b>" +
        "<small>" + (locked
          ? "Conclua o mundo " + (level.id - 1) + " para desbloquear 🔒"
          : "🎯 " + level.target + " maçãs" + (finished ? " · concluído ✅" : "")) + "</small>" +
        '<span class="world-stars">' +
          [1,2,3].map(function (i) { return i <= stars ? "⭐" : "☆"; }).join("") +
        "</span></span>";
      btn.addEventListener("click", function () {
        Audio_.unlock();
        if (locked) {
          Audio_.click();
          showOverlay('<span class="big-emoji">🔒</span><h2>MUNDO BLOQUEADO</h2>' +
            "<p>Conclua o mundo <b>" + (level.id - 1) + " — " + LEVELS[level.id - 2].name +
            "</b> para desbloquear <b>" + level.name + "</b>!</p>" +
            '<div class="overlay-actions"><button class="btn btn-play" id="ov-ok">ENTENDI! 👍</button></div>');
          $("ov-ok").addEventListener("click", hideOverlay);
          return;
        }
        startLevel(level.id, true);
      });
      node.appendChild(btn);
      if (finished) {
        var badge = document.createElement("span");
        badge.className = "world-badge"; badge.textContent = "⭐";
        node.appendChild(badge);
      }
      trail.appendChild(node);
    });
  }

  function renderRecords() {
    $("rec-record").textContent = progress.record;
    $("rec-stars").textContent = totalStars() + "/30";
    $("rec-worlds").textContent = progress.completed.length + "/10";
    $("rec-coins").textContent = progress.coins;
    $("records-list").innerHTML = LEVELS.map(function (level) {
      var locked = level.id > progress.unlocked;
      var stars = progress.stars[level.id] || 0;
      return '<div class="record-row"><span>' + (locked ? "🔒 " : level.emoji + " ") +
        level.id + ". " + level.name + "</span><span>" +
        (locked ? "bloqueado"
                : [1,2,3].map(function (i) { return i <= stars ? "⭐" : "☆"; }).join("") +
                  " · " + (progress.best[level.id] || 0) + " pts") + "</span></div>";
    }).join("");
  }

  function renderShop() {
    syncCoins();
    var grid = $("shop-grid"); grid.innerHTML = "";
    SKINS.forEach(function (s) {
      var owned = progress.ownedSkins.indexOf(s.id) !== -1;
      var selected = progress.skin === s.id;
      var card = document.createElement("div");
      card.className = "skin-card" + (selected ? " selected" : "");
      var dots = "";
      for (var i = 0; i < 5; i++)
        dots += '<span style="background:' + s.colors[i % s.colors.length] + '"></span>';
      var btnHtml;
      if (selected) btnHtml = '<button class="btn btn-using" disabled>✅ USANDO</button>';
      else if (owned) btnHtml = '<button class="btn btn-use">USAR ESTA</button>';
      else if (progress.coins >= s.price) btnHtml = '<button class="btn btn-buy">🪙 ' + s.price + " — COMPRAR</button>";
      else btnHtml = '<button class="btn btn-cant" disabled>🪙 ' + s.price + " (faltam " + (s.price - progress.coins) + ")</button>";
      card.innerHTML = '<div class="skin-preview">' + dots + "</div><b>" + s.name + "</b>" + btnHtml;
      var btn = card.querySelector("button");
      if (!btn.disabled) btn.addEventListener("click", function () {
        Audio_.unlock();
        if (!owned) {
          progress.coins -= s.price;
          progress.ownedSkins.push(s.id);
          Audio_.coin(); confetti();
        } else Audio_.click();
        progress.skin = s.id; save(); renderShop();
      });
      grid.appendChild(card);
    });
  }

  /* ---------------- estado da partida ---------------- */
  var game = null;
  var SPECIALS = [
    { type: "golden",  emoji: "🍏", label: "Maçã dourada! +30 ⭐" },
    { type: "star",    emoji: "⭐", label: "Estrela! +20 ⭐ e +5 🪙" },
    { type: "rainbow", emoji: "🌈", label: "Maçã arco-íris! +50 ⭐" },
    { type: "shield",  emoji: "🛡️", label: "Escudo! Protege de 1 batida 🛡️" },
    { type: "clock",   emoji: "⏰", label: "Relógio! Cobrinha mais lenta ⏰" }
  ];

  function obstacleSet(level) {
    var set = {};
    level.obstacles.forEach(function (o) { set[o[0] + "," + o[1]] = true; });
    return set;
  }
  function freeCell() {
    var occupied = {};
    game.snake.forEach(function (s) { occupied[s.x + "," + s.y] = true; });
    if (game.apple) occupied[game.apple.x + "," + game.apple.y] = true;
    if (game.special) occupied[game.special.x + "," + game.special.y] = true;
    var free = [];
    for (var y = 0; y < GRID; y++) for (var x = 0; x < GRID; x++) {
      var key = x + "," + y;
      if (!occupied[key] && !game.obstacles[key]) free.push({ x: x, y: y });
    }
    return free.length ? free[Math.floor(Math.random() * free.length)] : null;
  }

  function startLevel(levelId, resetAttempts) {
    var level = LEVELS[levelId - 1];
    stopTick();
    game = {
      level: level, obstacles: obstacleSet(level),
      snake: DATA.SPAWN.map(function (s) { return { x: s.x, y: s.y }; }),
      dir: { x: 1, y: 0 }, queue: [],
      apple: null, special: null, specialUntil: 0,
      apples: 0, score: 0, attempts: resetAttempts ? 0 : (game ? game.attempts : 0),
      shield: false, slowUntil: 0, celebrateUntil: 0,
      running: false, paused: false, over: false, timer: null,
      newlyUnlocked: 0
    };
    game.apple = freeCell();
    hideOverlay();
    show("game");
    if (progress.sound) { Audio_.unlock(); Audio_.startMusic(); }
    updateHud(); draw();
    countdown(function () {
      if (!game || game.over) return;
      game.running = true;
      scheduleTick();
    });
  }

  function countdown(done) {
    var el = $("countdown"), n = 3;
    el.hidden = false; el.textContent = n;
    var iv = setInterval(function () {
      n--;
      if (n > 0) { el.textContent = n; Audio_.click(); }
      else if (n === 0) { el.textContent = "VAI! 🐍"; el.style.fontSize = "64px"; }
      else { clearInterval(iv); el.hidden = true; el.style.fontSize = ""; done(); }
    }, 480);
  }

  function currentSpeed() {
    var base = Math.max(game.level.speed - 45, game.level.speed - game.apples * 2);
    if (Date.now() < game.slowUntil) base = Math.round(base * 1.55);
    return base;
  }
  function scheduleTick() {
    stopTick();
    if (!game || !game.running || game.paused || game.over) return;
    game.timer = setTimeout(function () { tick(); scheduleTick(); }, currentSpeed());
  }
  function stopTick() { if (game && game.timer) { clearTimeout(game.timer); game.timer = null; } }

  function setDirection(x, y) {
    if (!game || game.over || game.paused) return;
    var last = game.queue.length ? game.queue[game.queue.length - 1] : game.dir;
    if (last.x === -x && last.y === -y) return;      // sem inversão instantânea
    if (last.x === x && last.y === y) return;
    if (game.queue.length < 3) game.queue.push({ x: x, y: y });
  }

  function isBlocked(x, y, ignoreTail) {
    if (x < 0 || y < 0 || x >= GRID || y >= GRID) return true;
    if (game.obstacles[x + "," + y]) return true;
    var body = ignoreTail ? game.snake.slice(0, -1) : game.snake;
    return body.some(function (s) { return s.x === x && s.y === y; });
  }

  function tick() {
    if (!game || !game.running || game.paused || game.over) return;
    if (game.queue.length) game.dir = game.queue.shift();
    var head = game.snake[0];
    var nx = head.x + game.dir.x, ny = head.y + game.dir.y;
    var eatingApple = game.apple && nx === game.apple.x && ny === game.apple.y;
    var eatingSpecial = game.special && nx === game.special.x && ny === game.special.y;

    if (isBlocked(nx, ny, !eatingApple)) {
      if (game.shield && shieldSave()) { draw(); return; }
      return gameOver();
    }
    game.snake.unshift({ x: nx, y: ny });
    if (eatingApple) eatApple();
    else if (eatingSpecial) { eatSpecial(); game.snake.pop(); }
    else game.snake.pop();

    if (game.special && Date.now() > game.specialUntil) game.special = null;
    updateHud(); draw();
  }

  // Escudo: consome a proteção e vira para um lado seguro, se existir.
  function shieldSave() {
    var head = game.snake[0];
    var options = [{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}].filter(function (d) {
      return !isBlocked(head.x + d.x, head.y + d.y, true);
    });
    if (!options.length) return false;
    game.shield = false;
    game.dir = options[0]; game.queue = [];
    game.celebrateUntil = Date.now() + 700;
    Audio_.shieldSave();
    toast("🛡️ O escudo te salvou!");
    updateHud();
    return true;
  }

  function eatApple() {
    game.apples++; game.score += 10; progress.coins += 1;
    game.celebrateUntil = Date.now() + 650;
    Audio_.eat();
    if (game.apples >= game.level.target) { save(); return levelComplete(); }
    game.apple = freeCell();
    if (!game.special && game.apples % 3 === 0 && Math.random() < 0.85) spawnSpecial();
    save();
  }
  function spawnSpecial() {
    var cell = freeCell(); if (!cell) return;
    var def = SPECIALS[Math.floor(Math.random() * SPECIALS.length)];
    game.special = { x: cell.x, y: cell.y, type: def.type, emoji: def.emoji, label: def.label };
    game.specialUntil = Date.now() + 9000;
  }
  function eatSpecial() {
    var s = game.special; game.special = null;
    game.celebrateUntil = Date.now() + 650;
    if (s.type === "golden") game.score += 30;
    else if (s.type === "star") { game.score += 20; progress.coins += 5; Audio_.coin(); }
    else if (s.type === "rainbow") game.score += 50;
    else if (s.type === "shield") game.shield = true;
    else if (s.type === "clock") game.slowUntil = Date.now() + 8000;
    if (s.type !== "star") Audio_.special();
    toast(s.emoji + " " + s.label);
    save();
  }

  function finishRunCommon() {
    game.over = true; game.running = false; stopTick(); Audio_.stopMusic();
    if (game.score > progress.record) progress.record = game.score;
    if (game.score > (progress.best[game.level.id] || 0)) progress.best[game.level.id] = game.score;
    save(); updateHud();
  }

  function levelComplete() {
    finishRunCommon();
    var level = game.level;
    var stars = game.attempts === 0 ? 3 : (game.attempts <= 2 ? 2 : 1);
    var firstTime = progress.completed.indexOf(level.id) === -1;
    if (firstTime) progress.completed.push(level.id);
    if (stars > (progress.stars[level.id] || 0)) progress.stars[level.id] = stars;
    var bonus = firstTime ? 10 + stars * 5 : 5;
    progress.coins += bonus;
    game.newlyUnlocked = 0;
    if (level.id < LEVELS.length && progress.unlocked < level.id + 1) {
      progress.unlocked = level.id + 1;
      game.newlyUnlocked = level.id + 1;
    }
    save(); confetti();

    if (level.id === LEVELS.length) {
      Audio_.win();
      showOverlay('<span class="big-emoji">🏆</span>' +
        "<h2>PARABÉNS! VOCÊ É UM MESTRE DAS COBRINHAS!</h2>" + starsHtml(stars) +
        "<p>⭐ Pontuação final: <b>" + game.score + "</b></p>" +
        "<p>🌟 Total de estrelas: <b>" + totalStars() + "/30</b> · 🪙 +" + bonus + " moedas</p>" +
        '<div class="overlay-actions">' +
        '<button class="btn btn-big btn-play" id="ov-again">🔁 JOGAR NOVAMENTE</button>' +
        '<button class="btn btn-map" id="ov-map">🗺️ VOLTAR AO MAPA</button></div>');
      $("ov-again").addEventListener("click", function () { startLevel(1, true); });
      $("ov-map").addEventListener("click", function () { hideOverlay(); show("map"); });
      return;
    }
    Audio_.win();
    showOverlay('<span class="big-emoji">🎉</span><h2>FASE CONCLUÍDA!</h2>' + starsHtml(stars) +
      "<p>" + level.emoji + " " + level.name + "</p>" +
      "<p>⭐ Pontos: <b>" + game.score + "</b> · 🍎 " + game.apples + "/" + level.target +
      " · 🪙 +" + bonus + " moedas</p>" +
      '<div class="overlay-actions">' +
      '<button class="btn btn-big btn-play" id="ov-next">➡️ PRÓXIMA FASE</button>' +
      '<button class="btn btn-map" id="ov-map">🗺️ VOLTAR AO MAPA</button></div>');
    $("ov-next").addEventListener("click", function () {
      if (game.newlyUnlocked) showUnlock(game.newlyUnlocked);
      else startLevel(level.id + 1, true);
    });
    $("ov-map").addEventListener("click", function () { hideOverlay(); show("map"); });
  }

  function showUnlock(levelId) {
    var level = LEVELS[levelId - 1];
    Audio_.unlockWorld(); confetti();
    showOverlay('<span class="big-emoji">' + level.emoji + "</span>" +
      "<h2>NOVO MUNDO DESBLOQUEADO!</h2>" +
      "<p><b>" + level.id + ". " + level.name + "</b></p>" +
      "<p>🎯 Meta: " + level.target + " maçãs. Boa aventura! 🐍</p>" +
      '<div class="overlay-actions">' +
      '<button class="btn btn-big btn-play" id="ov-explore">🌟 EXPLORAR AGORA</button>' +
      '<button class="btn btn-map" id="ov-map">🗺️ VOLTAR AO MAPA</button></div>');
    $("ov-explore").addEventListener("click", function () { startLevel(levelId, true); });
    $("ov-map").addEventListener("click", function () { hideOverlay(); show("map"); });
  }

  function gameOver() {
    var level = game.level;
    game.attempts++;
    finishRunCommon();
    Audio_.lose(); draw();
    showOverlay('<span class="big-emoji">💫</span><h2>OPS! TENTE NOVAMENTE!</h2>' +
      "<p>A cobrinha bateu, mas você consegue! 💪</p>" +
      "<p>⭐ Pontos: <b>" + game.score + "</b> · 🍎 " + game.apples + "/" + level.target + "</p>" +
      '<div class="overlay-actions">' +
      '<button class="btn btn-big btn-play" id="ov-retry">🔁 JOGAR NOVAMENTE</button>' +
      '<button class="btn btn-map" id="ov-map">🗺️ VOLTAR AO MAPA</button></div>');
    $("ov-retry").addEventListener("click", function () { startLevel(level.id, false); });
    $("ov-map").addEventListener("click", function () { hideOverlay(); show("map"); });
  }

  function pauseGame() {
    if (!game || game.over || !game.running || game.paused) return;
    game.paused = true; stopTick(); Audio_.stopMusic();
    showOverlay('<span class="big-emoji">⏸️</span><h2>PAUSADO</h2>' +
      "<p>" + game.level.emoji + " " + game.level.name + " · ⭐ " + game.score + " pontos</p>" +
      '<div class="overlay-actions">' +
      '<button class="btn btn-big btn-play" id="ov-resume">▶️ CONTINUAR</button>' +
      '<button class="btn btn-how" id="ov-restart">🔁 REINICIAR FASE</button>' +
      '<button class="btn btn-sound" id="ov-sound">' + (progress.sound ? "🔊 SOM: LIGADO" : "🔇 SOM: DESLIGADO") + "</button>" +
      '<button class="btn btn-map" id="ov-map">🗺️ VOLTAR AO MAPA</button>' +
      '<button class="btn btn-records" id="ov-home">🏠 MENU INICIAL</button></div>');
    $("ov-resume").addEventListener("click", resumeGame);
    $("ov-restart").addEventListener("click", function () { startLevel(game.level.id, false); });
    $("ov-sound").addEventListener("click", function () { toggleSound(); pauseRefreshSound(); });
    $("ov-map").addEventListener("click", function () { hideOverlay(); show("map"); });
    $("ov-home").addEventListener("click", function () { hideOverlay(); show("home"); });
  }
  function pauseRefreshSound() {
    var b = $("ov-sound");
    if (b) b.textContent = progress.sound ? "🔊 SOM: LIGADO" : "🔇 SOM: DESLIGADO";
  }
  function resumeGame() {
    if (!game) return;
    hideOverlay(); game.paused = false; scheduleTick();
    if (progress.sound) { Audio_.unlock(); Audio_.startMusic(); }
  }

  function updateHud() {
    if (!game) return;
    $("hud-world").textContent = "Fase " + game.level.id + " " + game.level.emoji;
    $("hud-world-name").textContent = game.level.name;
    $("hud-score").textContent = game.score;
    $("hud-apples").textContent = game.apples + "/" + game.level.target;
    $("hud-record").textContent = Math.max(progress.record, game.score);
    $("hud-shield").hidden = !game.shield;
    $("hud-clock").hidden = !(Date.now() < game.slowUntil);
    $("game-progress-fill").style.width =
      Math.min(100, game.apples / game.level.target * 100) + "%";
  }

  /* ---------------- desenho (pixel art colorida) ---------------- */
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  // decoração fixa por fase (posições pseudo-aleatórias com semente)
  function decorCells(level) {
    var seed = level.id * 7919, cells = [];
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 14; i++) {
      cells.push({ x: Math.floor(rnd() * GRID), y: Math.floor(rnd() * GRID),
                   emoji: level.decor[i % level.decor.length] });
    }
    return cells;
  }

  function draw() {
    if (!game) return;
    var level = game.level, now = Date.now();
    for (var y = 0; y < GRID; y++) for (var x = 0; x < GRID; x++) {
      ctx.fillStyle = (x + y) % 2 ? level.groundA : level.groundB;
      ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
    }
    ctx.font = (CELL * 0.62) + "px serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.globalAlpha = 0.4;
    decorCells(level).forEach(function (d) {
      if (!game.obstacles[d.x + "," + d.y])
        ctx.fillText(d.emoji, d.x * CELL + CELL / 2, d.y * CELL + CELL / 2);
    });
    ctx.globalAlpha = 1;

    level.obstacles.forEach(function (o) {
      ctx.fillStyle = "rgba(0,0,0,.18)";
      roundRect(o[0] * CELL + 2, o[1] * CELL + 4, CELL - 4, CELL - 4, 8); ctx.fill();
      ctx.fillStyle = level.accent;
      roundRect(o[0] * CELL + 2, o[1] * CELL + 1, CELL - 4, CELL - 4, 8); ctx.fill();
      ctx.font = (CELL * 0.72) + "px serif";
      ctx.fillText(level.obstacleEmoji, o[0] * CELL + CELL / 2, o[1] * CELL + CELL / 2 + 1);
    });

    if (game.apple) drawApple(game.apple, now);
    if (game.special) {
      var s = game.special, cx = s.x * CELL + CELL / 2, cy = s.y * CELL + CELL / 2;
      var pulse = 1 + Math.sin(now / 180) * 0.08;
      ctx.beginPath(); ctx.arc(cx, cy, CELL * 0.46 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff"; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = "#ffb347"; ctx.stroke();
      ctx.font = (CELL * 0.66) + "px serif";
      ctx.fillText(s.emoji, cx, cy + 1);
    }
    drawSnake(now);
    if (game.shield) {
      var h = game.snake[0];
      ctx.beginPath();
      ctx.arc(h.x * CELL + CELL / 2, h.y * CELL + CELL / 2, CELL * 0.62, 0, Math.PI * 2);
      ctx.setLineDash([6, 5]); ctx.lineDashOffset = -now / 40;
      ctx.lineWidth = 3; ctx.strokeStyle = "#4dabf7"; ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function drawApple(pos, now) {
    var cx = pos.x * CELL + CELL / 2, cy = pos.y * CELL + CELL / 2 + 2;
    var r = CELL * 0.36 * (1 + Math.sin(now / 220) * 0.07);
    ctx.fillStyle = "rgba(0,0,0,.18)";
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.85, r * 0.9, r * 0.32, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e03131";
    ctx.beginPath(); ctx.arc(cx - r * 0.38, cy, r * 0.78, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + r * 0.38, cy, r * 0.78, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#7a4a21"; ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.7); ctx.quadraticCurveTo(cx + 2, cy - r * 1.15, cx + r * 0.3, cy - r * 1.25); ctx.stroke();
    ctx.fillStyle = "#37b24d";
    ctx.beginPath(); ctx.ellipse(cx + r * 0.55, cy - r * 1.05, r * 0.42, r * 0.2, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.75)";
    ctx.beginPath(); ctx.arc(cx - r * 0.45, cy - r * 0.35, r * 0.2, 0, Math.PI * 2); ctx.fill();
  }

  // Cobrinha idêntica à do ícone pixel do app: cabeça grande DE FRENTE,
  // olhos enormes pretos com brilho em cruz, bochechinhas rosadas,
  // boquinha minúscula e corpo grosso de blocos segmentados com
  // contorno preto, luz em cima e sombra embaixo.
  function drawSnake(now) {
    var colors = skin().colors, shadow = skin().dark;
    var celebrating = now < game.celebrateUntil;
    var k = CELL / 32;
    var OUTLINE = "#0d1f14";
    function rect(x, y, w, h, c) {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }
    // bloco segmentado do corpo, com cantos em degrau de pixel
    function segment(cx, cy, s, color) {
      var u = 3 * k;
      rect(cx - s / 2 + u, cy - s / 2, s - 2 * u, s, OUTLINE);
      rect(cx - s / 2, cy - s / 2 + u, s, s - 2 * u, OUTLINE);
      var i = 3 * k, w = s - 2 * i;
      rect(cx - w / 2 + u, cy - w / 2, w - 2 * u, w, color);
      rect(cx - w / 2, cy - w / 2 + u, w, w - 2 * u, color);
      rect(cx - w / 2 + u, cy - w / 2, w - 2 * u, w * 0.3, "rgba(255,255,255,.28)");
      rect(cx - w / 2 + u, cy + w / 2 - w * 0.3, w - 2 * u, w * 0.3, shadow);
      rect(cx - w / 2 + u, cy + w / 2 - w * 0.3, w - 2 * u, w * 0.3, "rgba(0,0,0,.12)");
    }
    // corpo contínuo e grosso, como no ícone: liga os segmentos antes dos blocos
    for (var j = game.snake.length - 1; j >= 1; j--) {
      var a = game.snake[j], b = game.snake[j - 1];
      var ax = a.x * CELL + CELL / 2, ay = a.y * CELL + CELL / 2;
      var bx = b.x * CELL + CELL / 2, by = b.y * CELL + CELL / 2;
      var wdt = 30 * k;
      rect(Math.min(ax, bx) - (ax === bx ? wdt / 2 : 0), Math.min(ay, by) - (ay === by ? wdt / 2 : 0),
           Math.abs(bx - ax) + (ax === bx ? wdt : 0), Math.abs(by - ay) + (ay === by ? wdt : 0), OUTLINE);
      var w2 = wdt - 6 * k;
      rect(Math.min(ax, bx) - (ax === bx ? w2 / 2 : 0), Math.min(ay, by) - (ay === by ? w2 / 2 : 0),
           Math.abs(bx - ax) + (ax === bx ? w2 : 0), Math.abs(by - ay) + (ay === by ? w2 : 0), colors[j % colors.length]);
    }
    for (var i = game.snake.length - 1; i >= 1; i--) {
      var seg = game.snake[i];
      var t = i / Math.max(1, game.snake.length - 1);
      segment(seg.x * CELL + CELL / 2, seg.y * CELL + CELL / 2,
              (36 - t * 7) * k, colors[i % colors.length]);
    }
    // cabeça grande de frente, como no ícone
    var head = game.snake[0];
    var cx = head.x * CELL + CELL / 2, cy = head.y * CELL + CELL / 2 - 2 * k;
    var dx = game.dir.x, dy = game.dir.y;
    var hw = 54 * k * (celebrating ? 1.07 : 1);   // largura da cabeça
    var hh = 42 * k * (celebrating ? 1.07 : 1);   // altura da cabeça
    var u = 4 * k;
    // contorno preto em degraus
    rect(cx - hw / 2 + 2 * u, cy - hh / 2, hw - 4 * u, hh, OUTLINE);
    rect(cx - hw / 2 + u, cy - hh / 2 + u, hw - 2 * u, hh - 2 * u, OUTLINE);
    rect(cx - hw / 2, cy - hh / 2 + 2 * u, hw, hh - 4 * u, OUTLINE);
    // verde da cabeça
    var iw = hw - 6 * k, ih = hh - 6 * k;
    rect(cx - iw / 2 + 2 * u, cy - ih / 2, iw - 4 * u, ih, colors[0]);
    rect(cx - iw / 2 + u, cy - ih / 2 + u, iw - 2 * u, ih - 2 * u, colors[0]);
    rect(cx - iw / 2, cy - ih / 2 + 2 * u, iw, ih - 4 * u, colors[0]);
    // luz em cima, sombra embaixo
    rect(cx - iw / 2 + 2 * u, cy - ih / 2, iw - 4 * u, ih * 0.24, "rgba(255,255,255,.25)");
    rect(cx - iw / 2 + 2 * u, cy + ih / 2 - ih * 0.2, iw - 4 * u, ih * 0.2, shadow);
    rect(cx - iw / 2 + 2 * u, cy + ih / 2 - ih * 0.2, iw - 4 * u, ih * 0.2, "rgba(0,0,0,.1)");
    // olhos enormes (pupilas olham para onde ela vai)
    var blinking = now % 3200 < 160;
    [-1, 1].forEach(function (side) {
      var ex = cx + side * 13 * k, ey = cy - 4 * k;
      if (celebrating) {
        rect(ex - 7 * k, ey - 1 * k, 4 * k, 4 * k, OUTLINE);
        rect(ex - 3 * k, ey - 5 * k, 6 * k, 4 * k, OUTLINE);
        rect(ex + 3 * k, ey - 1 * k, 4 * k, 4 * k, OUTLINE);
      } else if (blinking || game.over) {
        rect(ex - 7 * k, ey + 2 * k, 14 * k, 4 * k, OUTLINE);
      } else {
        rect(ex - 7 * k, ey - 9 * k, 14 * k, 17 * k, "#ffffff");
        rect(ex - 6 * k + dx * 2 * k, ey - 6 * k + dy * 2 * k, 12 * k, 14 * k, "#0a1420");
        rect(ex - 5 * k + dx * 2 * k, ey - 8 * k + dy * 2 * k, 6 * k, 6 * k, "#ffffff");
        // brilho em cruz, igual ao ícone
        rect(ex + 1 * k + dx * 2 * k, ey + 1 * k + dy * 2 * k, 2.5 * k, 7 * k, "#ffffff");
        rect(ex - 1.5 * k + dx * 2 * k, ey + 3.5 * k + dy * 2 * k, 7 * k, 2.5 * k, "#ffffff");
      }
      // bochechinha rosada logo abaixo do olho
      rect(ex + side * 3 * k - 4 * k, ey + 10 * k, 8 * k, 4 * k, "#ff9ecb");
    });
    // boquinha minúscula no centro
    if (celebrating) {
      rect(cx - 5 * k, cy + 9 * k, 10 * k, 8 * k, "#7a1f2b");
      rect(cx - 3 * k, cy + 13 * k, 6 * k, 4 * k, "#ff8fab");
    } else {
      rect(cx - 6 * k, cy + 10 * k, 3 * k, 4 * k, OUTLINE);
      rect(cx - 3 * k, cy + 13 * k, 6 * k, 3 * k, OUTLINE);
      rect(cx + 3 * k, cy + 10 * k, 3 * k, 4 * k, OUTLINE);
    }
    // linguinha bifurcada saindo da boquinha de vez em quando
    if (now % 2400 < 450 && !game.over && !celebrating) {
      rect(cx - 1.5 * k, cy + 16 * k, 3 * k, 7 * k, "#ff5964");
      rect(cx - 6 * k, cy + 21 * k, 5 * k, 3 * k, "#ff5964");
      rect(cx + 1 * k, cy + 21 * k, 5 * k, 3 * k, "#ff5964");
    }
  }

  // redesenha para piscadas/pulso dos itens mesmo entre passos
  setInterval(function () {
    if (screens.game.classList.contains("active") && game) { draw(); updateHud(); }
  }, 140);

  /* ---------------- controles ---------------- */
  function toggleSound() {
    progress.sound = !progress.sound; save();
    Audio_.setEnabled(progress.sound);
    if (progress.sound && screens.game.classList.contains("active") && game && !game.paused && !game.over) {
      Audio_.unlock(); Audio_.startMusic();
    }
    updateSoundButtons();
  }
  document.addEventListener("pointerdown", function () {
    Audio_.unlock();
    if (progress.sound && screens.game.classList.contains("active") && game && !game.paused && !game.over) {
      Audio_.startMusic();
    }
  }, { once: false });

  $("btn-play").addEventListener("click", function () {
    Audio_.unlock();
    var next = LEVELS.filter(function (l) {
      return l.id <= progress.unlocked && progress.completed.indexOf(l.id) === -1;
    })[0];
    startLevel(next ? next.id : progress.unlocked, true);
  });
  $("btn-map").addEventListener("click", function () { Audio_.click(); show("map"); });
  $("btn-how").addEventListener("click", function () { Audio_.click(); show("how"); });
  $("btn-records").addEventListener("click", function () { Audio_.click(); show("records"); });
  $("btn-shop").addEventListener("click", function () { Audio_.click(); show("shop"); });
  $("btn-sound-home").addEventListener("click", toggleSound);
  $("btn-pause").addEventListener("click", pauseGame);
  document.querySelectorAll("[data-go]").forEach(function (btn) {
    btn.addEventListener("click", function () { Audio_.click(); show(btn.dataset.go); });
  });
  $("btn-reset").addEventListener("click", function () {
    showOverlay('<span class="big-emoji">⚠️</span><h2>APAGAR PROGRESSO?</h2>' +
      "<p>Estrelas, moedas, mundos e recordes serão apagados e a aventura recomeça do Jardim das Maçãs.</p>" +
      '<div class="overlay-actions">' +
      '<button class="btn btn-danger" id="ov-reset-yes">SIM, APAGAR TUDO</button>' +
      '<button class="btn btn-play" id="ov-reset-no">NÃO, MANTER MEU PROGRESSO</button></div>');
    $("ov-reset-yes").addEventListener("click", function () {
      progress = defaultProgress(); save();
      Audio_.setEnabled(progress.sound);
      hideOverlay(); show("home");
    });
    $("ov-reset-no").addEventListener("click", hideOverlay);
  });

  var KEY_DIRS = {
    ArrowUp: [0,-1], ArrowDown: [0,1], ArrowLeft: [-1,0], ArrowRight: [1,0],
    w: [0,-1], s: [0,1], a: [-1,0], d: [1,0],
    W: [0,-1], S: [0,1], A: [-1,0], D: [1,0]
  };
  document.addEventListener("keydown", function (e) {
    if (!screens.game.classList.contains("active")) return;
    if (e.key === " " || e.key === "Escape") {
      e.preventDefault();
      if (game && game.paused) resumeGame(); else pauseGame();
      return;
    }
    var d = KEY_DIRS[e.key];
    if (d) { e.preventDefault(); Audio_.unlock(); setDirection(d[0], d[1]); }
  });

  var DIR_MAP = { up: [0,-1], down: [0,1], left: [-1,0], right: [1,0] };
  document.querySelectorAll(".dpad-btn").forEach(function (btn) {
    btn.addEventListener("pointerdown", function (e) {
      e.preventDefault(); Audio_.unlock();
      var d = DIR_MAP[btn.dataset.dir]; setDirection(d[0], d[1]);
    });
  });

  var touchStart = null;
  canvas.addEventListener("touchstart", function (e) {
    var t = e.changedTouches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: true });
  canvas.addEventListener("touchmove", function (e) {
    if (!touchStart) return;
    e.preventDefault();
    var t = e.changedTouches[0];
    var dx = t.clientX - touchStart.x, dy = t.clientY - touchStart.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) setDirection(dx > 0 ? 1 : -1, 0);
    else setDirection(0, dy > 0 ? 1 : -1);
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: false });
  canvas.addEventListener("touchend", function () { touchStart = null; });

  function leaveGame() {
    Audio_.stopAll();   // saiu do jogo/app: nenhum som continua tocando
    if (game && game.running && !game.paused && !game.over) pauseGame();
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) leaveGame();
  });
  window.addEventListener("pagehide", leaveGame);
  window.addEventListener("blur", leaveGame);

  /* ---------------- início ---------------- */
  Audio_.setEnabled(progress.sound);
  show("home");
})();
