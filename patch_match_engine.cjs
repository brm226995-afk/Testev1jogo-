const fs = require('fs');
let code = fs.readFileSync('src/components/MatchEngine.tsx', 'utf8');

// Add stats state
code = code.replace(
  "const [score, setScore] = useState({ home: 0, away: 0 });",
  "const [score, setScore] = useState({ home: 0, away: 0 });\n  const [matchStats, setMatchStats] = useState({ homePossession: 0, awayPossession: 0, homeShots: 0, awayShots: 0, homePasses: 0, awayPasses: 0 });"
);

// Add local variables inside useEffect
const localVars = `    let homeScore = 0;
    let awayScore = 0;
    let homePossTicks = 0;
    let awayPossTicks = 0;
    let homeShots = 0;
    let awayShots = 0;
    let homePasses = 0;
    let awayPasses = 0;
    let lastTeamWithBall = null;`;
code = code.replace("    let homeScore = 0;\n    let awayScore = 0;", localVars);

// Update stats in the loop
// Find "const update = (dt: number) => {"
// and we'll add some tracking to player logic.

// Instead of rewriting everything, let's just insert some stats tracking.

const updateFunc = `    const update = (dt: number) => {`;
const newUpdateFunc = `    const update = (dt: number) => {
      // Stats sync
      if (Math.random() < 0.05) { // Throttle updates to UI
         const totalPoss = homePossTicks + awayPossTicks;
         setMatchStats({
            homePossession: totalPoss > 0 ? Math.round((homePossTicks / totalPoss) * 100) : 50,
            awayPossession: totalPoss > 0 ? Math.round((awayPossTicks / totalPoss) * 100) : 50,
            homeShots, awayShots, homePasses, awayPasses
         });
      }`;
code = code.replace(updateFunc, newUpdateFunc);

// Possession
const hasBallCheck = `        const hasBall = distToBall < PLAYER_RADIUS + BALL_RADIUS + 5;`;
const newHasBallCheck = `        const hasBall = distToBall < PLAYER_RADIUS + BALL_RADIUS + 5;
        if (hasBall) {
           if (p.isHome) homePossTicks++; else awayPossTicks++;
           if (lastTeamWithBall !== (p.isHome ? 'HOME' : 'AWAY')) {
               lastTeamWithBall = p.isHome ? 'HOME' : 'AWAY';
           }
        }`;
code = code.replace(hasBallCheck, newHasBallCheck);

// Shots and Passes
// Manual shoot:
code = code.replace(`              ball.vx = p.isHome ? 15 : -15; // Shoot towards opponent goal`, `              if (p.isHome) homeShots++; else awayShots++;\n              ball.vx = p.isHome ? 15 : -15; // Shoot towards opponent goal`);
// AI shoot
code = code.replace(`                 ball.vx = p.isHome ? 15 : -15;\n                 ball.vy = (targetGoalY - p.y) * 0.05 + (Math.random() - 0.5) * 5;`, `                 if (p.isHome) homeShots++; else awayShots++;\n                 ball.vx = p.isHome ? 15 : -15;\n                 ball.vy = (targetGoalY - p.y) * 0.05 + (Math.random() - 0.5) * 5;`);
// Manual Pass
code = code.replace(`            // User passing forward\n            ball.vx = ballCarrier.isHome ? 12 : -12;`, `            // User passing forward\n            if (ballCarrier.isHome) homePasses++; else awayPasses++;\n            ball.vx = ballCarrier.isHome ? 12 : -12;`);
code = code.replace(`              if (dist > 0) {\n                ball.vx = (dx / dist) * 12;`, `              if (dist > 0) {\n                if (ballCarrier.isHome) homePasses++; else awayPasses++;\n                ball.vx = (dx / dist) * 12;`);
// AI pass
code = code.replace(`                ball.vx = (dx / dist) * 12;\n                ball.vy = (dy / dist) * 12;`, `                if (p.isHome) homePasses++; else awayPasses++;\n                ball.vx = (dx / dist) * 12;\n                ball.vy = (dy / dist) * 12;`);

// Wait, the "AI pass" part is around line 355
// "ball.vx = (dx / dist) * 12;"
// Let's use regex.

fs.writeFileSync('src/components/MatchEngine.tsx', code);
