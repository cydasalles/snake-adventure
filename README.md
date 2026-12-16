# 🐍 Snake Adventure — A Grande Aventura da Cobrinha 🍎

<p align="center">
  <img src="docs/icon.svg" alt="Cobrinha pixel verde de olhos enormes ao lado de uma maçã vermelha" width="320">
</p>

<p align="center">
  <b>👾 Pixel art retrô</b> · <b>🗺️ 10 mundos</b> · <b>⭐ 30 estrelas</b> · <b>📱 Android</b> · <b>🔌 Funciona offline</b>
</p>

🌐 **Página de apresentação do jogo:** [`docs/index.html`](docs/index.html) — para publicar com GitHub Pages, ative em **Settings → Pages → Deploy from a branch → `main` / `/docs`**. Como o repositório é privado, a página pública depende do plano da conta; sem Pages, é só abrir o arquivo no navegador.

---

**A Grande Aventura da Cobrinha**: o clássico jogo da cobrinha dos anos 90 transformado em aventura infantil, com **10 mundos temáticos**, mapa de progressão com cadeados, estrelas, moedas, itens especiais (maçã dourada, estrela, maçã arco-íris, escudo e relógio), loja para trocar a cor da cobrinha e sons retrô. Funciona **offline** e o progresso fica salvo no aparelho.

> **Importante:** esta é a versão standalone (APK). O progresso do jogo dentro do Muse **não migra automaticamente** para cá — no APK a aventura começa do zero, salva neste celular. São progressos separados, igual ao LunaIA.

---

## Os 10 mundos

| # | Mundo | Meta |
|---|-------|------|
| 1 | 🌻 Jardim das Maçãs | 5 maçãs |
| 2 | 🌲 Floresta Encantada | 7 maçãs |
| 3 | 🍓 Mundo das Frutas | 10 maçãs |
| 4 | 🪵 Floresta dos Desafios | 12 maçãs |
| 5 | 🌈 Vale do Arco-Íris | 15 maçãs |
| 6 | ❄️ Mundo do Gelo | 17 maçãs |
| 7 | 🏜️ Deserto Misterioso | 20 maçãs |
| 8 | 💎 Caverna dos Cristais | 22 maçãs |
| 9 | 🌆 Cidade Futurista | 25 maçãs |
| 10 | 🏆 O Grande Desafio | 30 maçãs |

Concluir um mundo desbloqueia o próximo. Dá para rejogar mundos já abertos para ganhar mais estrelas (até 3 por fase) e moedas para a loja de cores. 🎨

---

## Testar antes no navegador (sem instalar nada)

Se você tem um computador com Node.js:

```bash
npm start
```

Depois abra **http://localhost:8080** no navegador. No computador, jogue com as **setas** ou **W A S D** e pause com **espaço**. No celular, use os botões grandes ou deslize o dedo.

Para conferir que nenhum cenário tem caminho bloqueado:

```bash
npm run check-levels
```

---

## Opção A — Gerar o APK pelo GitHub Actions (sem instalar Android Studio)

É o mesmo caminho do LunaIA: o GitHub compila o APK para você na nuvem.

1. Entre em **github.com** com a sua conta.
2. Clique em **New repository**, dê o nome **`snake-adventure`**, marque **Private** (privado) e crie o repositório.
3. Suba **todos os arquivos desta pasta** para o repositório:
   - Na página do repositório, clique em **Add file → Upload files**;
   - Arraste os arquivos e pastas do projeto e clique em **Commit changes**.
   - ⚠️ Atenção à pasta oculta **`.github`** (é ela que gera o APK). Se o navegador não deixar arrastar pasta oculta, crie o arquivo manualmente no passo 4 — ou use o GitHub Desktop / `git` (comandos abaixo).
4. **Se a pasta `.github` não subir** (ou se a integração do Muse não tiver permissão de *Workflows* para enviá-la), crie o arquivo na mão:
   - No repositório, clique em **Add file → Create new file**;
   - No nome, digite exatamente: `.github/workflows/build-apk.yml`
   - Cole o conteúdo do arquivo `.github/workflows/build-apk.yml` desta pasta;
   - Clique em **Commit changes**.
5. Abra a aba **Actions** do repositório. O trabalho **“Gerar APK (debug)”** começa sozinho a cada envio (push). Se não começar, clique nele e depois em **Run workflow**.
6. Espere ficar verde ✅ (alguns minutos). Clique no trabalho concluído e, em **Artifacts**, baixe **`snake-adventure-apk-debug`** — dentro do zip está o arquivo **`app-debug.apk`**.
7. Passe o `app-debug.apk` para o celular (WhatsApp para você mesma, e-mail, cabo USB ou Google Drive) e toque nele para instalar.
8. O Android vai avisar que é um app de fora da Play Store. Toque em **Configurações** e permita **“Instalar apps desconhecidos”** para o app que você usou para abrir o arquivo (Arquivos, Chrome, WhatsApp etc.), depois volte e confirme **Instalar**.
9. Abra o **Snake Adventure** na tela inicial e jogue! 🐍

Toda vez que você subir uma alteração no GitHub, um APK novo é gerado do mesmo jeito. Instalar a nova versão por cima mantém o progresso salvo no aparelho.

Com Git instalado, o equivalente ao passo 3 é:

```bash
git init
git add .
git commit -m "Snake Adventure"
git branch -M main
git remote add origin https://github.com/cydasalles/snake-adventure.git
git push -u origin main
```

> Nota: repositórios privados têm uma cota mensal gratuita de minutos do GitHub Actions — mais do que suficiente para gerar este APK de vez em quando.

---

## Opção B — Gerar o APK no seu computador (Android Studio)

1. Instale o **Node.js** (nodejs.org, versão LTS) e o **Android Studio** (developer.android.com/studio).
2. Abra um terminal **dentro desta pasta** e rode:

   ```bash
   npm install
   npx cap add android
   npx cap sync android
   npx cap open android
   ```

3. No Android Studio, use **Build → Build App Bundle(s) / APK(s) → Build APK(s)**. O APK sai em `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## Estrutura do projeto

```
www/                    o jogo (HTML/CSS/JS puro, sem build, offline)
  index.html            telas: início, mapa, loja, recordes, jogo
  css/styles.css        visual retrô infantil
  js/levels.js          os 10 mundos, obstáculos e cores da cobrinha
  js/audio.js           sons retrô e música (WebAudio, sem arquivos)
  js/game.js            mecânica, itens, estrelas, moedas, progresso
  icon.svg              ícone do jogo
assets/icon.svg         ícone (fonte para gerar ícones do Android)
tools/check-levels.js   verificação BFS dos 10 cenários
capacitor.config.json   appId com.cyda.snakeadventure
server.js               servidor de teste no navegador (npm start)
.github/workflows/build-apk.yml   receita do GitHub Actions
```

O progresso (mundos desbloqueados, estrelas, moedas, recorde, cor da cobrinha e som) é salvo automaticamente no aparelho, em `localStorage`. Na tela **Recordes** dá para apagar tudo e recomeçar a aventura.

Boa aventura! 🌈
