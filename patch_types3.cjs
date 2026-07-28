const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');

if (!code.includes('COPA_TERRA')) {
  code = code.replace(
    "mode?: 'LEAGUE' | 'COPA';",
    "mode?: 'LEAGUE' | 'COPA' | 'COPA_TERRA' | 'OLIMPIADAS';"
  );
  fs.writeFileSync('src/types.ts', code);
}
