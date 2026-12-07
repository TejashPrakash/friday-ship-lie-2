import fs from 'node:fs';
import path from 'node:path';

function readEntry(readmePath: string): string {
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
  return '';
}

async function main() {
  const readmePath = path.resolve('README.md');
  const entryLine = readEntry(readmePath);

  console.log(entryLine);

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (outputDir) {
    const resolvedOutputDir = path.resolve(outputDir);
    fs.mkdirSync(resolvedOutputDir, { recursive: true });
    
    fs.copyFileSync(readmePath, path.join(resolvedOutputDir, 'README.md'));
    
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
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
