const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// For handleSimulateAll (lines 228-236 approx)
const simLeagueReg = /newLeague = newLeague\.map\(team => \{[\s\S]*?if \(team\.name === \(tempState\.teamName \|\| 'Seu Time'\)\) \{[\s\S]*?\} else \{[\s\S]*?\}[\s\S]*?\}\);/;
const simLeagueRep = `newLeague = newLeague.map(team => {
                          const userTier = tempState.league.find(t => t.name === (tempState.teamName || 'Seu Time'))?.tier || 'A';
                          if (team.tier !== userTier) return team;
                          if (team.name === (tempState.teamName || 'Seu Time')) {
                            return { ...team, played: team.played + 1, points: team.points + (isWin ? 3 : isDraw ? 1 : 0), wins: team.wins + (isWin ? 1 : 0), draws: team.draws + (isDraw ? 1 : 0), losses: team.losses + (!isWin && !isDraw ? 1 : 0) };
                          } else if (team.name === result.opponentName) {
                            return { ...team, played: team.played + 1, points: team.points + (!isWin && !isDraw ? 3 : isDraw ? 1 : 0), wins: team.wins + (!isWin && !isDraw ? 1 : 0), draws: team.draws + (isDraw ? 1 : 0), losses: team.losses + (isWin ? 1 : 0) };
                          } else {
                            const isWinBot = Math.random() > 0.5;
                            const isDrawBot = !isWinBot && Math.random() > 0.5;
                            return { ...team, played: team.played + 1, points: team.points + (isWinBot ? 3 : isDrawBot ? 1 : 0), wins: team.wins + (isWinBot ? 1 : 0), draws: team.draws + (isDrawBot ? 1 : 0), losses: team.losses + (!isWinBot && !isDrawBot ? 1 : 0) };
                          }
                        });`;

code = code.replace(simLeagueReg, simLeagueRep);


// For handleMatchEnd (lines 362-387 approx)
const matchEndLeagueReg = /newLeague = newLeague\.map\(team => \{[\s\S]*?if \(team\.name === \(gameState\.teamName \|\| 'Seu Time'\)\) \{[\s\S]*?\} else \{[\s\S]*?\}[\s\S]*?\}\);/;
const matchEndLeagueRep = `newLeague = newLeague.map(team => {
        const userTier = gameState.league.find(t => t.name === (gameState.teamName || 'Seu Time'))?.tier || 'A';
        if (team.tier !== userTier) return team;
        if (team.name === (gameState.teamName || 'Seu Time')) {
          return {
            ...team,
            played: team.played + 1,
            points: team.points + (isWin ? 3 : isDraw ? 1 : 0),
            wins: team.wins + (isWin ? 1 : 0),
            draws: team.draws + (isDraw ? 1 : 0),
            losses: team.losses + (!isWin && !isDraw ? 1 : 0)
          };
        } else if (team.name === opponent[0]?.teamName) {
          return {
            ...team,
            played: team.played + 1,
            points: team.points + (!isWin && !isDraw ? 3 : isDraw ? 1 : 0),
            wins: team.wins + (!isWin && !isDraw ? 1 : 0),
            draws: team.draws + (isDraw ? 1 : 0),
            losses: team.losses + (isWin ? 1 : 0)
          };
        } else {
          const otherWin = Math.random() > 0.6;
          const otherDraw = !otherWin && Math.random() > 0.5;
          return {
            ...team,
            played: team.played + 1,
            points: team.points + (otherWin ? 3 : otherDraw ? 1 : 0),
            wins: team.wins + (otherWin ? 1 : 0),
            draws: team.draws + (otherDraw ? 1 : 0),
            losses: team.losses + (!otherWin && !otherDraw ? 1 : 0)
          };
        }
      });`;
      
code = code.replace(matchEndLeagueReg, matchEndLeagueRep);

fs.writeFileSync('src/App.tsx', code);
