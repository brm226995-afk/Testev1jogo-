const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const targetStr = `      setGameState({
        ...gameState,
        balance: gameState.balance + profit + winBonus,
        day: gameState.day + 1,
        league: newLeague,
        trophies: newTrophies,
        messages: newMessages,
        mode: newMode,
        copaPlayed: newCopaPlayed
      });`;

const newTargetStr = `      setGameState({
        ...gameState,
        squad: gameState.squad.map(p => ({ ...p, trainedThisMatch: false })),
        balance: gameState.balance + profit + winBonus,
        day: gameState.day + 1,
        league: newLeague,
        trophies: newTrophies,
        messages: newMessages,
        mode: newMode,
        copaPlayed: newCopaPlayed
      });`;

if (code.includes(targetStr)) {
  code = code.replace(targetStr, newTargetStr);
  fs.writeFileSync('src/App.tsx', code);
}
