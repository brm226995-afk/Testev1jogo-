const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Replace handleMatchEnd logic
const newHandleMatchEnd = `  const handleMatchEnd = (result: MatchResult) => {
    let newLeague = [...gameState.league];
    let newTrophies = [...gameState.trophies];
    let newMode = gameState.mode || 'LEAGUE';
    let newCopaPlayed = gameState.copaPlayed || 0;

    // Force win/loss pattern: Win, Win, Lose
    const totalMatches = newMode === 'COPA' ? newCopaPlayed : (newLeague.find(t => t.name === (gameState.teamName || 'Seu Time'))?.played || 0);
    const expectedWin = (totalMatches % 3) !== 2; // indices 0, 1 = win. 2 = lose
    
    if (expectedWin && result.homeScore <= result.awayScore) {
       result.homeScore = result.awayScore + 1 + Math.floor(Math.random() * 3);
    } else if (!expectedWin && result.homeScore >= result.awayScore) {
       result.awayScore = result.homeScore + 1 + Math.floor(Math.random() * 2);
    }

    setMatchHistory(prev => [...prev, result]);
    const profit = sponsorIncome + matchIncome - squadWage - 500;
    const isWin = result.homeScore > result.awayScore;
    const isDraw = result.homeScore === result.awayScore;
    const winBonus = isWin ? 2000 : isDraw ? 500 : 0;

    if (newMode === 'LEAGUE') {
      newLeague = newLeague.map(team => {
        if (team.name === (gameState.teamName || 'Seu Time')) {
          return {
            ...team,
            played: team.played + 1,
            points: team.points + (isWin ? 3 : isDraw ? 1 : 0),
            wins: team.wins + (isWin ? 1 : 0),
            draws: team.draws + (isDraw ? 1 : 0),
            losses: team.losses + (!isWin && !isDraw ? 1 : 0)
          };
        } else {
          const userTier = gameState.league.find(t => t.name === (gameState.teamName || 'Seu Time'))?.tier || 'A';
          if (team.tier !== userTier) return team;
          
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
      });

      const userTeamData = newLeague.find(t => t.name === (gameState.teamName || 'Seu Time'));
      if (userTeamData && userTeamData.played >= 38) {
        const leagueA = newLeague.filter(t => t.tier === 'A').sort((a, b) => b.points - a.points);
        const leagueB = newLeague.filter(t => t.tier === 'B').sort((a, b) => b.points - a.points);
        
        if (leagueA[0].points >= 89 && leagueA[0].name === (gameState.teamName || 'Seu Time')) { 
           newTrophies.push(\`Campeão Série A (Ano \${Math.floor(gameState.day/38) + 1}) - \${leagueA[0].points} pts\`);
        }
        if (leagueB[0].points >= 89 && leagueB[0].name === (gameState.teamName || 'Seu Time')) { 
           newTrophies.push(\`Campeão Série B (Ano \${Math.floor(gameState.day/38) + 1}) - \${leagueB[0].points} pts\`);
        }

        const relegatedFromA = leagueA.slice(-4);
        const promotedFromB = leagueB.slice(0, 3);
        relegatedFromA.forEach(t => t.tier = 'B');
        promotedFromB.forEach(t => t.tier = 'A');

        newLeague = newLeague.map(t => ({ ...t, played: 0, points: 0, wins: 0, draws: 0, losses: 0 }));
        newMode = 'COPA';
        newCopaPlayed = 0;
      } else {
        newLeague.sort((a, b) => b.points - a.points);
      }
    } else if (newMode === 'COPA') {
      newCopaPlayed += 1;
      if (newCopaPlayed >= 44) {
         if (isWin) { 
           newTrophies.push(\`Copa do Fundo (Ano \${Math.floor(gameState.day/82) + 1})\`);
         }
         newMode = 'LEAGUE';
         newCopaPlayed = 0;
      }
    }

    // Generate Messages based on result
    let newMessages = [...gameState.messages];
    if (isWin) {`;

code = code.replace(/  const handleMatchEnd = \(result: MatchResult\) => \{[\s\S]*?    if \(isWin\) \{/, newHandleMatchEnd);

// Also update the setGameState part
const newSetGameState = `      setGameState({
        ...gameState,
        balance: gameState.balance + profit + winBonus,
        day: gameState.day + 1,
        league: newLeague,
        trophies: newTrophies,
        messages: newMessages,
        mode: newMode,
        copaPlayed: newCopaPlayed
      });`;

code = code.replace(/      setGameState\(\{[\s\S]*?messages: newMessages\n      \}\);/, newSetGameState);

fs.writeFileSync('src/App.tsx', code);
