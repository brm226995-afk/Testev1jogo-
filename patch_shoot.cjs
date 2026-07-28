const fs = require('fs');
let code = fs.readFileSync('src/components/MatchEngine.tsx', 'utf8');

// Fix manual shoot
code = code.replace(
  "ball.vx = p.isHome ? 15 : -15; // Shoot towards opponent goal",
  "ball.x = p.x + (p.isHome ? 25 : -25); // Move ball out of possession radius\n              ball.vx = p.isHome ? 15 : -15; // Shoot towards opponent goal"
);

// Fix AI shoot
code = code.replace(
  "ball.vx = p.isHome ? 15 : -15;\n                 ball.vy = (targetGoalY - p.y) * 0.05 + (Math.random() - 0.5) * 5;",
  "ball.x = p.x + (p.isHome ? 25 : -25);\n                 ball.vx = p.isHome ? 15 : -15;\n                 ball.vy = (targetGoalY - p.y) * 0.05 + (Math.random() - 0.5) * 5;"
);

// Fix Manual Pass (forward)
code = code.replace(
  "ball.vx = ballCarrier.isHome ? 12 : -12;\n            ball.vy = (Math.random() - 0.5) * 4;",
  "ball.x = ballCarrier.x + (ballCarrier.isHome ? 25 : -25);\n            ball.vx = ballCarrier.isHome ? 12 : -12;\n            ball.vy = (Math.random() - 0.5) * 4;"
);

// Fix Team mate pass
code = code.replace(
  "ball.vx = (dx / dist) * 12;\n                ball.vy = (dy / dist) * 12;\n                // Move ball slightly ahead to avoid immediate re-collision\n                ball.x += ball.vx * 1.5;\n                ball.y += ball.vy * 1.5;",
  "ball.vx = (dx / dist) * 12;\n                ball.vy = (dy / dist) * 12;\n                ball.x = ballCarrier.x + (dx / dist) * 25;\n                ball.y = ballCarrier.y + (dy / dist) * 25;"
);

// Fix Scoreboard Names
const oldScoreboard = `<div className="flex justify-between text-white text-2xl font-bold font-mono">
          <div className="text-green-400">HOME {score.home}</div>
          <div>TIME: {time}'</div>
          <div className="text-red-400">{score.away} AWAY</div>
        </div>`;
const newScoreboard = `<div className="flex justify-between text-white text-2xl font-bold font-mono">
          <div className="text-green-400">{homeTeam[0]?.teamName || 'HOME'} {score.home}</div>
          <div>TIME: {time}'</div>
          <div className="text-red-400">{score.away} {opponentName || 'AWAY'}</div>
        </div>`;
code = code.replace(oldScoreboard, newScoreboard);

fs.writeFileSync('src/components/MatchEngine.tsx', code);
