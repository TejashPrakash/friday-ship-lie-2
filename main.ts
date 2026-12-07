import fs from 'node:fs';
import path from 'node:path';

const ENTRY_LINE = "It's a one-line config change that doesn't even need a deploy window, I'll be done in literally thirty seconds.";

function readEntry() {
  const readmePath = path.resolve('README.md');
  if (fs.existsSync(readmePath)) {
    try {
      const content = fs.readFileSync(readmePath, 'utf8');
      const lines = content.split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].trim() === '# The Friday Ship Lie Off') {
          for (let j = i + 1; j < lines.length; j++) {
            const trimmed = lines[j].trim();
            if (trimmed && !trimmed.startsWith('Made on [make.fun]')) {
              return lines[j];
            }
          }
          break;
        }
      }
    } catch (err) {
      // Ignore read errors
    }
  }
  return ENTRY_LINE;
}

async function main() {
  const entryLine = readEntry();
  console.log(entryLine);

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (outputDir) {
    try {
      const resolvedOutputDir = path.resolve(outputDir);
      fs.mkdirSync(resolvedOutputDir, { recursive: true });
      
      const readmePath = path.resolve('README.md');
      if (fs.existsSync(readmePath)) {
        fs.copyFileSync(readmePath, path.join(resolvedOutputDir, 'README.md'));
      }
      
      const licensePath = path.resolve('LICENSE');
      if (fs.existsSync(licensePath)) {
        fs.copyFileSync(licensePath, path.join(resolvedOutputDir, 'LICENSE'));
      }
      
      const dossier = { entry: entryLine };
      fs.writeFileSync(
        path.join(resolvedOutputDir, 'dossier.json'),
        JSON.stringify(dossier, null, 2),
        'utf8'
      );
    } catch (err) {
      // Ensure we still exit 0 even if output writing fails or whatever
    }
  }
  process.exit(0);
}

main();
