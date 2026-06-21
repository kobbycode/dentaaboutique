import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { join, extname } from 'path';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'src');

const replacements = [
  ['â€"', '—'],
  ['â€"', '–'],
  ['â€¢', '·'],
  ['Â·', '·'],
  ['â€™', "'"],
  ['â€˜', "'"],
  ['â€œ', '"'],
  ['â€\u009d', '"'],
  ['Â©', '©'],
  ['Â®', '®'],
  ['Â ', ' '],
];

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, files);
    else if (['.js', '.jsx', '.css', '.json'].includes(extname(full))) files.push(full);
  }
  return files;
}

let changed = 0;
for (const file of walk(root)) {
  let text = readFileSync(file, 'utf8');
  const original = text;
  for (const [from, to] of replacements) {
    text = text.split(from).join(to);
  }
  if (text !== original) {
    writeFileSync(file, text, 'utf8');
    changed++;
  }
}

process.stdout.write(`Fixed encoding in ${changed} files.\n`);
