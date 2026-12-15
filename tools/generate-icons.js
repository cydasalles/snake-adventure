// Gera os ícones do Android a partir da imagem aprovada (tools/icon-source.js).
// Roda sozinho depois do `cap sync` (hook capacitor:sync:after do package.json),
// então o APK já nasce com o ícone pixel da cobrinha, sem passo manual.
"use strict";
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const resDir = path.join(root, "android", "app", "src", "main", "res");

if (!fs.existsSync(path.join(root, "android"))) {
  console.log("[icones] pasta android/ ainda não existe; pulando.");
  process.exit(0);
}

const sharp = require("sharp");
const source = Buffer.from(require("./icon-source.js"), "base64");

// tamanhos por densidade: [ícone clássico, primeiro plano adaptativo]
const DENSITIES = {
  "mipmap-mdpi": [48, 108],
  "mipmap-hdpi": [72, 162],
  "mipmap-xhdpi": [96, 216],
  "mipmap-xxhdpi": [144, 324],
  "mipmap-xxxhdpi": [192, 432],
};

async function main() {
  // recorta as bordas brancas do desenho, ficando só o quadrado colorido
  const trimmedRaw = await sharp(source).trim({ threshold: 12 }).png().toBuffer();
  // corta os cantinhos brancos do desenho arredondado (senão aparecem no ícone)
  const meta = await sharp(trimmedRaw).metadata();
  const inset = Math.round(meta.width * 0.075);
  const trimmed = await sharp(trimmedRaw)
    .extract({ left: inset, top: inset,
               width: meta.width - inset * 2, height: meta.height - inset * 2 })
    .png().toBuffer();

  for (const [folder, [legacy, foreground]] of Object.entries(DENSITIES)) {
    const dir = path.join(resDir, folder);
    fs.mkdirSync(dir, { recursive: true });

    // ícone clássico (quadrado cheio)
    await sharp(trimmed).resize(legacy, legacy).png()
      .toFile(path.join(dir, "ic_launcher.png"));

    // ícone redondo (máscara circular)
    const circle = Buffer.from(
      `<svg width="${legacy}" height="${legacy}"><circle cx="${legacy / 2}" cy="${legacy / 2}" r="${legacy / 2}" fill="#fff"/></svg>`);
    await sharp(trimmed).resize(legacy, legacy)
      .composite([{ input: circle, blend: "dest-in" }]).png()
      .toFile(path.join(dir, "ic_launcher_round.png"));

    // primeiro plano do ícone adaptativo: desenho menor, com margem segura
    const inner = Math.round(foreground * 0.8);
    const pad = Math.round((foreground - inner) / 2);
    await sharp(trimmed).resize(inner, inner)
      .extend({ top: pad, bottom: foreground - inner - pad,
                left: pad, right: foreground - inner - pad,
                background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png().toFile(path.join(dir, "ic_launcher_foreground.png"));
  }

  // fundo do ícone adaptativo (azul do desenho) + descritores
  const valuesDir = path.join(resDir, "values");
  fs.mkdirSync(valuesDir, { recursive: true });
  fs.writeFileSync(path.join(valuesDir, "ic_launcher_background.xml"),
    '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n' +
    '    <color name="ic_launcher_background">#1D9DFC</color>\n</resources>\n');

  const anydpi = path.join(resDir, "mipmap-anydpi-v26");
  fs.mkdirSync(anydpi, { recursive: true });
  const adaptive =
    '<?xml version="1.0" encoding="utf-8"?>\n' +
    '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n' +
    '    <background android:drawable="@color/ic_launcher_background"/>\n' +
    '    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n' +
    '</adaptive-icon>\n';
  fs.writeFileSync(path.join(anydpi, "ic_launcher.xml"), adaptive);
  fs.writeFileSync(path.join(anydpi, "ic_launcher_round.xml"), adaptive);

  console.log("[icones] ícone pixel gerado em todas as densidades. 🐍");
}

main().catch((err) => { console.error("[icones] erro:", err); process.exit(1); });
