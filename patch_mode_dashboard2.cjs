const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /<span className="text-\[10px\] text-blue-200 uppercase tracking-widest mb-1">\{gameState.mode === 'COPA' \? 'Copa do Fundo' : gameState.mode === 'COPA_TERRA' \? 'Copa da Terra' : gameState.mode === 'OLIMPIADAS' \? 'Olimpíadas' : 'Campeonato'}<\/span>/;
const replacement = `<span className="text-[10px] text-blue-200 uppercase tracking-widest mb-1">Campeonato - Rodada {(gameState.league.find(t => t.name === (gameState.teamName || 'Seu Time'))?.played || 0) + 1}</span>`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/App.tsx', code);
