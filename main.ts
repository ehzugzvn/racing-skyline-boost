// Entry point: publish the static game + screenshots and the judge dossier.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const bot = process.env.MAKEFUN_BOT_DIR ?? import.meta.dirname;
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(out, { recursive: true });
cpSync(join(bot, "game"), join(out, "game"), { recursive: true });
cpSync(join(bot, "screenshots"), join(out, "screenshots"), { recursive: true });
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(out, "dossier.json"), dossier);
