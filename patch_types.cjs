const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');

const regex = /opponentName: string;\s*\}/;
const replacement = `opponentName: string;
  events?: { time: number, type: 'GOAL' | 'YELLOW_CARD' | 'RED_CARD' | 'INJURY', player: string, description: string }[];
}`;

if (code.match(regex)) {
   code = code.replace(regex, replacement);
   fs.writeFileSync('src/types.ts', code);
   console.log("types patched");
}
