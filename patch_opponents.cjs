const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldOpp = `    const nextOpponentName = newMode === 'COPA' 
      ? fictionalCopaTeams[(gameState.day % fictionalCopaTeams.length)]
      : fictionalBrazilianTeams[(gameState.day % fictionalBrazilianTeams.length)];`;

const newOpp = `    let nextOpponentName = '';
    if (newMode === 'COPA') {
       nextOpponentName = fictionalCopaTeams[(gameState.day % fictionalCopaTeams.length)];
    } else if (newMode === 'COPA_TERRA') {
       const earthTeams = ['Estrela Azul FC', 'Galaxy Clube', 'Meteoros FC', 'Cometas SC', 'Orbital United', 'Cosmic City', 'Lunar Rovers FC'];
       nextOpponentName = earthTeams[(gameState.day % earthTeams.length)];
    } else if (newMode === 'OLIMPIADAS') {
       const olympicTeams = ['Seleção Branca', 'Seleção Azul', 'Seleção Vermelha', 'Seleção Amarela', 'Seleção Verde'];
       nextOpponentName = olympicTeams[(gameState.day % olympicTeams.length)];
    } else {
       nextOpponentName = fictionalBrazilianTeams[(gameState.day % fictionalBrazilianTeams.length)];
    }`;

code = code.replace(oldOpp, newOpp);

fs.writeFileSync('src/App.tsx', code);
