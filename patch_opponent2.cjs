const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /let nextOpponentName = '';\s*if \(newMode[\s\S]*?const opp = generateOpponent/m;
const replacement = `const oppTier = newLeague.find(t => t.name === (gameState.teamName || 'Seu Time'))?.tier || 'A';
    const possibleOpponents = newLeague.filter(t => t.tier === oppTier && t.name !== (gameState.teamName || 'Seu Time'));
    const nextOpponentName = possibleOpponents[Math.floor(Math.random() * possibleOpponents.length)]?.name || 'Oponente';
    const opp = generateOpponent`;

code = code.replace(regex, replacement);

const regexCopa = /copaPlayed: newCopaPlayed,\s*/;
code = code.replace(regexCopa, "");
const regexMode = /mode: newMode,\s*/;
code = code.replace(regexMode, "");

fs.writeFileSync('src/App.tsx', code);
