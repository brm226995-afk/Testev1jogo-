const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

if (!code.includes('fictionalCopaTeams')) {
  code = code.replace("import { fictionalBrazilianTeams, fictionalBrazilianTeamsB, generateOpponent, generateMarket, generateInitialSquad, generateLeague, generatePlayer } from './data';", 
  "import { fictionalBrazilianTeams, fictionalBrazilianTeamsB, fictionalCopaTeams, generateOpponent, generateMarket, generateInitialSquad, generateLeague, generatePlayer } from './data';");
}

const opponentGenOld = `    // Pick next opponent based on league
    const nextOpponentName = fictionalBrazilianTeams[(gameState.day % fictionalBrazilianTeams.length)];
    const opp = generateOpponent(Math.min(90, 55 + gameState.day));
    opp[0].teamName = nextOpponentName; // attach team name for the engine
    setOpponent(opp);`;

const opponentGenNew = `    // Pick next opponent based on league
    const nextOpponentName = newMode === 'COPA' 
      ? fictionalCopaTeams[(gameState.day % fictionalCopaTeams.length)]
      : fictionalBrazilianTeams[(gameState.day % fictionalBrazilianTeams.length)];
    const opp = generateOpponent(Math.min(90, 55 + gameState.day));
    opp[0].teamName = nextOpponentName; // attach team name for the engine
    setOpponent(opp);`;

code = code.replace(opponentGenOld, opponentGenNew);
fs.writeFileSync('src/App.tsx', code);
