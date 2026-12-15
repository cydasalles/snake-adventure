// SNAKE ADVENTURE — sons retrô gerados por código (WebAudio, sem arquivos).
// O áudio só começa depois de uma interação da criança (regra dos navegadores).
(function (root) {
  "use strict";
  var ctx = null, master = null, musicTimer = null, noteIndex = 0;
  var enabled = true;

  function ensure() {
    if (!enabled) return null;
    if (!ctx) {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, delay, slideTo) {
    var ac = ensure(); if (!ac) return;
    var t = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator(), g = ac.createGain();
    osc.type = type || "square";
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  // Melodia alegre em loop (dó maior, estilo videogame antigo)
  var MELODY = [523,587,659,784, 659,587,523,587, 659,659,784,880, 784,659,587,523,
                523,587,659,784, 880,784,659,587, 523,587,659,587, 523,0,523,0];
  var BASS = [131, 196, 175, 196];

  function startMusic() {
    if (!enabled || musicTimer) return;
    if (!ensure()) return;
    musicTimer = setInterval(function () {
      if (!enabled) return;
      var note = MELODY[noteIndex % MELODY.length];
      if (note) tone(note, 0.22, "triangle", 0.07);
      if (noteIndex % 8 === 0) tone(BASS[(noteIndex / 8) % BASS.length | 0], 0.7, "sine", 0.08);
      noteIndex++;
    }, 260);
  }
  function stopMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }
  // Para TUDO: música e qualquer som em andamento (sair da tela/minimizar).
  function stopAll() {
    stopMusic();
    if (ctx && ctx.state === "running") ctx.suspend();
  }

  root.SnakeAudio = {
    setEnabled: function (on) {
      enabled = !!on;
      if (!enabled) stopMusic();
    },
    isEnabled: function () { return enabled; },
    unlock: function () { ensure(); },           // chamar no primeiro toque/clique
    startMusic: startMusic,
    stopMusic: stopMusic,
    stopAll: stopAll,
    click:   function () { tone(700, 0.08, "square", 0.06); },
    eat:     function () { tone(600, 0.12, "square", 0.12, 0, 1100); tone(1200, 0.1, "square", 0.08, 0.07); },
    coin:    function () { tone(988, 0.09, "square", 0.1); tone(1319, 0.18, "square", 0.1, 0.08); },
    special: function () { [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, 0.16, "square", 0.1, i * 0.09); }); },
    shieldSave: function () { tone(392, 0.15, "triangle", 0.14); tone(587, 0.2, "triangle", 0.14, 0.12); },
    win:     function () { [523,659,784,1047,784,1047].forEach(function (f, i) { tone(f, 0.24, "square", 0.11, i * 0.14); }); },
    unlockWorld: function () { [392,523,659,784,1047,1319].forEach(function (f, i) { tone(f, 0.26, "triangle", 0.13, i * 0.12); }); },
    lose:    function () { tone(392, 0.3, "triangle", 0.12, 0, 330); tone(262, 0.45, "triangle", 0.12, 0.25, 196); }
  };
})(window);
