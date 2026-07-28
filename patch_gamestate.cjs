const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');

if (!code.includes('stadiumLevel')) {
  code = code.replace(
    "copaPlayed?: number;",
    "copaPlayed?: number;\n  stadiumLevel?: number;\n  ticketPrice?: number;\n  activeSponsor?: string;\n  sponsorProgress?: number;"
  );
  fs.writeFileSync('src/types.ts', code);
}

let appCode = fs.readFileSync('src/App.tsx', 'utf8');

// Update init GameState
appCode = appCode.replace(
  "copaPlayed: 0",
  "copaPlayed: 0,\n      stadiumLevel: 1,\n      ticketPrice: 50,\n      activeSponsor: '',\n      sponsorProgress: 0"
);

fs.writeFileSync('src/App.tsx', appCode);
