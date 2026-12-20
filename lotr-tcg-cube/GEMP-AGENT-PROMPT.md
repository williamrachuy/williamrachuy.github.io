# Prompt: GEMP server + cube play + AI for the LotR TCG Cube site

You are working on the owner's home computer, which has Docker, a JDK (21), Maven and a Cloudflare tunnel.
Goal: a self-hosted GEMP server that plays the owner's LotR TCG cubes (draft, deck building, games) against
humans and decent AI opponents, linked from the existing static site. You have the reins: make the calls and
do as good a job as you can, but stop and ask before anything irreversible or public-facing (DNS, tunnel
routes, opening ports, pushing to `main`, pushing to any repo other than the owner's).

Keep reports short. The owner dislikes long explanations.

## What already exists

- **Static site** (GitHub Pages, repo `williamrachuy/williamrachuy.github.io`, served at
  `https://www.adividiardi.com/lotr-tcg-cube/`). Vanilla JS SPA in `lotr-tcg-cube/`:
  - `data.js`: every cube card (GEMP ids like `1_13`, collInfo `1R13`, original printed text) and the four cubes
    (`fellowship` sets 1-3, `towers` 4-6, `king` 7, 8, 10, `reflections` = all three plus 50 set-9 cards). Each cube is a
    list of `[id, copies]`. Cube errata (the owner's house rules) are in each card's `e` field. The Reflections list is my
    reconstruction from the owner's Drive docs, so confirm it with the owner.
  - `draft.js`: a simulated draft for 2-4 seats with basic bots (rarity + culture affinity). Methods: open picks (ring,
    ring-bearer, sites 1-9), booster, hunter-scavenger, and the 2-player "threaded" method (12 hidden cards; on your turn
    you look at a hidden card and keep it, look at one and leave it face up, or take a face-up card; each player takes 3,
    the rest are burned; one player drafts Free Peoples while the other drafts Shadow, then they swap).
    `rules.js` holds the owner's draft and house rules.
  - Look: the owner's Battlebox UI standard (`battlebox-web/docs/UI-STANDARD.md`, tokens in
    `battlebox-web/client/src/styles/tokens.css`).
  - Card images: `https://cdn.lotrtcgpc.net/cards/decipher/LOTRssnnn.jpg`. Icons are hotlinked from GEMP's repo.
- **GEMP** at `https://github.com/PlayersCouncil/gemp-lotr` (last checked at `8ccbd68a8d1c4f71d47bea57b3cd40bb6d797358`):
  - Modules: `gemp-lotr-common`, `-logic` (rules engine), `-cards` (HJSON card definitions, `lotrFormats.hjson`, draft
    and sealed definitions under `src/main/resources/`), `-server`, `-async` (web server and the web client in
    `src/main/web`, which includes a deck builder, the hall, formats, draft and sealed support), `-frontend`.
  - `docker/` has `docker-compose.yml`, the app and DB Dockerfiles, and a readme. Start there.
  - **It ships a bot system**: `gemp-lotr-server/src/main/java/com/gempukku/lotro/bots/` (`BotService`, `BotPlayer`,
    `BotProfile`, `ModelDirectory`; subpackages `rl/fotrstarters`, `council`, `shape`, `simulation`), headless
    `bot-vs-bot.sh`, `bot-train.sh` and `replay.sh`, and very detailed notes in `BOT-NOTES.md` (read "The bots to use"
    and "PR readiness" first), `BOT-DECISION-KINDS.md`, `COUNCIL-NOTES.md`, `SHAPE-NOTES.md`. The trained model sets the
    notes recommend (`bot-models-exp/sp-m4`, `sp-m10`, `sp-m12`, about 150 MB) are **not in the repo**; only small JSON
    files in `bot-models/` are. The server takes a model folder with `-Dbot.models=...` (see `docker-compose.yml` and
    `BotProfile.java`). Find out what plays with no models (rule-based/"council"/fallback) and what training it takes to
    produce a model set locally (`bot-train.sh`). The notes say training works headless without Docker or a DB.
- **Battlebox** (owner's repo `williamrachuy/battlebox-web`): MTG on Forge, hosted at home behind a Cloudflare tunnel at
  `https://www.adividiardi.com/battlebox/` (`docs/HOSTING.md`: bind 127.0.0.1, base path, trust proxy, invite-key access).
  Forge AI and draft notes: `docs/AI-STRENGTH.md`, `docs/LIMITED.md`, `docs/DRAFTPODS.md`, `docs/DRAFT-UX.md`. Use
  them for ideas, not as constraints.

## Tasks, in order

1. **Run GEMP locally** with its Docker setup. Get the hall, the deck builder and a casual game working in a browser.
   Run the test suite (`mvn test`) and report pass/fail counts.
2. **Standard play**: formats from `lotrFormats.hjson`, the deck builder, and the standard draft/sealed products should
   work as upstream intends.
3. **Cube support (the main goal)**:
   - Add the four cubes as GEMP draft/sealed formats built from the lists in `data.js` (write a converter script, don't
     copy by hand). Check how GEMP defines drafts (`draft/`, `draft-table/`, `sealed/` resources) and use those
     mechanisms where they fit.
   - Implement the owner's draft methods (`rules.js`/`draft.js`): open picks, booster, hunter-scavenger and the
     2-player threaded method, with 2, 3 or 4 seats, any of which can be bots.
   - Cube errata: the owner's house-rule texts override original text for those cards in cube formats only. Card text
     elsewhere stays the original printed version. Do not use Players Council errata in cube formats.
   - After the draft, players build a deck from their pool (house rules: 40-card minimum, see `rules.js`) and play it.
4. **AI**:
   - Gameplay: get GEMP's bots playing cube decks, which come from every block, not only FotR starters. Measure with
     `bot-vs-bot.sh` (win rate against the baseline, games finishing, CPU per game). Train or adapt models if that is
     what it takes; the notes describe how. Aim for "plays like a reasonable person" at a cost a home server can afford
     with a few games running at once.
   - Draft: a bot that picks well (card quality, keeping to its cultures, curve, the Free Peoples/Shadow balance, the
     threaded method's keep/reveal/take choices). Consider learning card ratings from the bots' own games (win rate
     when a card is in the deck) and from the owner's pick history if one exists.
5. **Hosting**: run it like Battlebox, behind the Cloudflare tunnel under a path such as
   `https://www.adividiardi.com/gemp/` (or another the owner picks). Propose the route and the access control (invite key
   or GEMP accounts) and wait for the owner's yes before changing the tunnel or DNS.
6. **Link from the static site**: a "Play" tab in `lotr-tcg-cube` that opens the server, and if possible a "draft this
   cube" deep link. Keep the Battlebox look. Commit on a branch and ask before pushing to `main`.

## Rules

- GEMP's license and attribution must be kept wherever its code or assets are redistributed. Check the repo's license
  before publishing anything built from it.
- Don't commit secrets (invite keys, DB passwords, tokens). Use environment variables.
- Large model files stay out of git (Git LFS or a download step, the owner's choice).
- Report at the end in a few lines: what works, test and bot-vs-bot numbers, what's blocked, what the owner needs to
  decide.
