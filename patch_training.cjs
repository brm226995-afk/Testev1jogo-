const fs = require('fs');
let code = fs.readFileSync('src/components/TrainingView.tsx', 'utf8');

code = code.replace(
  "if (gameState.energy < 10) return;",
  "if (gameState.energy < 10 || player.trainedThisMatch) return;"
);

code = code.replace(
  "rating: Math.min(99, p.rating + 1)",
  "rating: Math.min(99, p.rating + 1),\n          trainedThisMatch: true"
);

code = code.replace(
  "disabled={gameState.energy < 10}",
  "disabled={gameState.energy < 10 || selectedPlayer.trainedThisMatch}"
);
code = code.replace(
  "disabled={gameState.energy < 10}",
  "disabled={gameState.energy < 10 || selectedPlayer.trainedThisMatch}"
);
code = code.replace(
  "disabled={gameState.energy < 10}",
  "disabled={gameState.energy < 10 || selectedPlayer.trainedThisMatch}"
);

code = code.replace(
  "{gameState.energy}%</span>",
  "{gameState.energy}%</span>\n              {selectedPlayer.trainedThisMatch && <span className=\"text-yellow-400 ml-4\">Já treinou nesta rodada!</span>}"
);

fs.writeFileSync('src/components/TrainingView.tsx', code);
