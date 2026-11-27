import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const PROJECT_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function copyDirectoryFresh(src: string, dst: string): void {
  if (existsSync(dst)) rmSync(dst, { recursive: true, force: true });
  mkdirSync(dst, { recursive: true });
  if (existsSync(src)) cpSync(src, dst, { recursive: true });
}

function publishHearthledgerSite(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyDirectoryFresh(join(PROJECT_ROOT, 'app'), join(OUTPUT_DIR, 'app'));
  copyDirectoryFresh(join(PROJECT_ROOT, 'screenshots'), join(OUTPUT_DIR, 'screenshots'));

  const dossierPayload = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossierPayload);
}

publishHearthledgerSite();
