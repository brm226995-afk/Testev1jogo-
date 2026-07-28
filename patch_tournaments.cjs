const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldCopa = `    } else if (newMode === 'COPA') {
      newCopaPlayed += 1;
      if (newCopaPlayed >= 44) {
         if (isWin) { 
           newTrophies.push(\`Copa do Fundo (Ano \${Math.floor(gameState.day/82) + 1})\`);
         }
         newMode = 'LEAGUE';
         newCopaPlayed = 0;
      }
    }`;

const newCopa = `    } else if (newMode === 'COPA') {
      newCopaPlayed += 1;
      if (newCopaPlayed >= 44) {
         if (isWin) { 
           newTrophies.push(\`Copa do Fundo (Ano \${Math.floor(gameState.day/82) + 1})\`);
         }
         newMode = 'COPA_TERRA';
         newCopaPlayed = 0;
      }
    } else if (newMode === 'COPA_TERRA') {
      newCopaPlayed += 1;
      if (newCopaPlayed >= 70) {
         if (isWin) {
           newTrophies.push(\`Copa da Terra (Ano \${Math.floor(gameState.day/82) + 1})\`);
         }
         newMode = 'OLIMPIADAS';
         newCopaPlayed = 0;
      }
    } else if (newMode === 'OLIMPIADAS') {
      newCopaPlayed += 1;
      if (newCopaPlayed >= 10) {
         if (isWin) {
           newTrophies.push(\`Medalha de Ouro Olímpica (Ano \${Math.floor(gameState.day/82) + 1})\`);
         }
         newMode = 'LEAGUE';
         newCopaPlayed = 0;
      }
    }`;

code = code.replace(oldCopa, newCopa);

fs.writeFileSync('src/App.tsx', code);
