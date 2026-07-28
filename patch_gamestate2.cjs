const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');

if (!code.includes('nationalPlayerId')) {
  code = code.replace(
    "sponsorProgress?: number;",
    "sponsorProgress?: number;\n  nationalPlayerId?: string;"
  );
  fs.writeFileSync('src/types.ts', code);
}
