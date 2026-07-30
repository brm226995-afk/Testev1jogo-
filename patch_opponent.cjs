const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /const fictionalBrazilianTeams = \['Flamengo',.*?'Vitória'\];\s*nextOpponentName = fictionalBrazilianTeams\[\(gameState.day % fictionalBrazilianTeams.length\)\];/g;
const replacement = `const userTier = newLeague.find(t => t.name === (gameState.teamName || 'Seu Time'))?.tier || 'A';
       const possibleOpponents = newLeague.filter(t => t.tier === userTier && t.name !== (gameState.teamName || 'Seu Time'));
       nextOpponentName = possibleOpponents[Math.floor(Math.random() * possibleOpponents.length)]?.name || 'Oponente';`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/App.tsx', code);
