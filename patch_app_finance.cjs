const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  "<FinanceView balance={gameState.balance} squadWage={squadWage} matchIncome={matchIncome} sponsorIncome={sponsorIncome} />",
  "<FinanceView gameState={gameState} setGameState={setGameState} squadWage={squadWage} />"
);

// We need to use ticket logic for match income inside handleMatchEnd!
// "const profit = sponsorIncome + matchIncome - squadWage - 500;"
// Wait, I can inject this inside handleMatchEnd.

fs.writeFileSync('src/App.tsx', code);
