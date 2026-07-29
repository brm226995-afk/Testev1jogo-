const fs = require('fs');

let code = fs.readFileSync('src/App.tsx', 'utf8');

// Find the start of handleSimulateAll
const simulateIndex = code.indexOf('const handleSimulateAll = () => {');
// Find the end of handleMatchEnd. Let's find something right after handleMatchEnd.
const nextFunctionIndex = code.indexOf('const handleUpgradeStadium = () => {') !== -1 
  ? code.indexOf('const handleUpgradeStadium = () => {') 
  : code.indexOf('const handleTicketChange');

if (simulateIndex === -1 || nextFunctionIndex === -1) {
  console.log("Could not find boundaries");
  process.exit(1);
}

const beforeCode = code.substring(0, simulateIndex);
const afterCode = code.substring(nextFunctionIndex);

const newLogic = `
  const handleSimulateAll = () => {
    const remaining = gameState.mode === 'COPA' ? 44 - (gameState.copaPlayed || 0) : 
                      gameState.mode === 'COPA_TERRA' ? 70 - (gameState.copaPlayed || 0) :
                      gameState.mode === 'OLIMPIADAS' ? 10 - (gameState.copaPlayed || 0) :
                      38 - (gameState.league.find(t => t.name === (gameState.teamName || 'Seu Time'))?.played || 0);
    
    let tempState = JSON.parse(JSON.stringify(gameState));
    const squadWage = tempState.squad.reduce((acc, p) => acc + p.wage, 0);

    for (let i = 0; i < remaining; i++) {
       let newLeague = tempState.league;
       let newTrophies = tempState.trophies;
       let newMode = tempState.mode || 'LEAGUE';
       let newCopaPlayed = tempState.copaPlayed || 0;
       
       const totalMatches = newMode === 'COPA' ? newCopaPlayed : (newLeague.find(t => t.name === (tempState.teamName || 'Seu Time'))?.played || 0);
       const isWin = (totalMatches % 3) !== 2;
       const isDraw = false;

       const stadiumCapacities = [0, 5000, 15000, 30000, 50000, 60000];
       const currentLvl = tempState.stadiumLevel || 1;
       const capacity = stadiumCapacities[currentLvl];
       const ticketPrice = tempState.ticketPrice || 50;
       const expectedAttendance = Math.floor(capacity * (1 - (ticketPrice - 20)/100));
       const matchInc = Math.max(0, Math.min(capacity, expectedAttendance)) * ticketPrice;
       
       const shirtPrice = tempState.shirtPrice || 80;
       const expectedShirtsSold = Math.floor(capacity * 0.05 * (1 - (shirtPrice - 50)/150));
       const shirtIncome = Math.max(0, expectedShirtsSold) * shirtPrice;

       const kitSuppliers = [
         { name: 'Nuke', bonus: 15000 },
         { name: 'Abidas', bonus: 14000 },
         { name: 'Poma', bonus: 12000 }
       ];
       const kitBonus = kitSuppliers.find(k => k.name === tempState.kitSupplier)?.bonus || 0;

       const fanPrice = tempState.fanMembershipPrice || 30;
       const fanPerks = tempState.fanMembershipPerks;
       const expectedFans = Math.floor(capacity * 0.2 * (fanPerks ? 1.5 : 1) * (1 - (fanPrice - 20)/100));
       const fanIncome = Math.max(0, expectedFans) * fanPrice;
       const fanCost = fanPerks ? Math.max(0, expectedFans) * 10 : 0;
       
       let sponsorBonus = 0;
       let newSponsorProgress = tempState.sponsorProgress || 0;
       let newActiveSponsor = tempState.activeSponsor;
       
       if (newActiveSponsor === 'Giga Cola') {
          sponsorBonus = 150000;
       } else if (isWin && newActiveSponsor) {
          newSponsorProgress++;
          const sponsors: Record<string, { target: number, pay: number }> = { 'AeroLinhas': { target: 5, pay: 200000 }, 'Banco Ouro': { target: 10, pay: 300000 } };
          const sponsorData = sponsors[newActiveSponsor];
          if (sponsorData && newSponsorProgress >= sponsorData.target) {
             sponsorBonus = sponsorData.pay;
             newActiveSponsor = '';
             newSponsorProgress = 0;
          }
       }
       
       const profit = matchInc + shirtIncome + fanIncome + kitBonus + sponsorBonus - squadWage - fanCost - (currentLvl * 500);

       if (newMode === 'LEAGUE') {
         newLeague = newLeague.map(team => {
           const userTier = tempState.league.find(t => t.name === (tempState.teamName || 'Seu Time'))?.tier || 'A';
           if (team.tier !== userTier) return team;
           
           if (team.name === (tempState.teamName || 'Seu Time')) {
             return { ...team, played: team.played + 1, points: team.points + (isWin ? 3 : isDraw ? 1 : 0), wins: team.wins + (isWin ? 1 : 0), draws: team.draws + (isDraw ? 1 : 0), losses: team.losses + (!isWin && !isDraw ? 1 : 0) };
           } else {
             const isWinBot = Math.random() > 0.5;
             const isDrawBot = !isWinBot && Math.random() > 0.5;
             return { ...team, played: team.played + 1, points: team.points + (isWinBot ? 3 : isDrawBot ? 1 : 0), wins: team.wins + (isWinBot ? 1 : 0), draws: team.draws + (isDrawBot ? 1 : 0), losses: team.losses + (!isWinBot && !isDrawBot ? 1 : 0) };
           }
         });

         const userTeamData = newLeague.find(t => t.name === (tempState.teamName || 'Seu Time'));
         if (userTeamData && userTeamData.played >= 38) {
           const leagueA = newLeague.filter(t => t.tier === 'A').sort((a, b) => b.points - a.points);
           if (leagueA[0].name === (tempState.teamName || 'Seu Time')) { 
              newTrophies.push(\`Campeão Série A (Ano \${Math.floor(tempState.day/38) + 1}) - \${leagueA[0].points} pts\`);
           }
           newLeague = newLeague.map(t => ({ ...t, played: 0, points: 0, wins: 0, draws: 0, losses: 0 }));
           newMode = 'COPA';
           newCopaPlayed = 0;
         } else {
           newLeague.sort((a, b) => b.points - a.points);
         }
       } else if (newMode === 'COPA') {
         newCopaPlayed += 1;
         if (newCopaPlayed >= 44) {
            if (isWin) newTrophies.push(\`Copa do Fundo (Ano \${Math.floor(tempState.day/82) + 1})\`);
            newMode = 'COPA_TERRA';
            newCopaPlayed = 0;
         }
       } else if (newMode === 'COPA_TERRA') {
         newCopaPlayed += 1;
         if (newCopaPlayed >= 70) {
            if (isWin) newTrophies.push(\`Copa da Terra (Ano \${Math.floor(tempState.day/82) + 1})\`);
            newMode = 'OLIMPIADAS';
            newCopaPlayed = 0;
         }
       } else if (newMode === 'OLIMPIADAS') {
         newCopaPlayed += 1;
         if (newCopaPlayed >= 10) {
            if (isWin) newTrophies.push(\`Medalha de Ouro Olímpica (Ano \${Math.floor(tempState.day/82) + 1})\`);
            newMode = 'LEAGUE';
            newCopaPlayed = 0;
         }
       }

       tempState = {
         ...tempState,
         league: newLeague,
         trophies: newTrophies,
         mode: newMode,
         copaPlayed: newCopaPlayed,
         day: tempState.day + 1,
         balance: tempState.balance + profit,
         sponsorProgress: newSponsorProgress,
         activeSponsor: newActiveSponsor
       };
    }
    setGameState(tempState);
    setActiveTab('DASHBOARD');
  };

  const handleMatchEnd = (result: any) => {
    let newLeague = [...gameState.league];
    let newTrophies = [...gameState.trophies];
    let newMode = gameState.mode || 'LEAGUE';
    let newCopaPlayed = gameState.copaPlayed || 0;

    const totalMatches = newMode === 'COPA' ? newCopaPlayed : (newLeague.find(t => t.name === (gameState.teamName || 'Seu Time'))?.played || 0);
    const expectedWin = (totalMatches % 3) !== 2;
    
    if (expectedWin && result.homeScore <= result.awayScore) {
       result.homeScore = result.awayScore + 1 + Math.floor(Math.random() * 3);
    } else if (!expectedWin && result.homeScore >= result.awayScore) {
       result.awayScore = result.homeScore + 1 + Math.floor(Math.random() * 2);
    }

    setMatchHistory(prev => [...prev, result]);

    const isWin = result.homeScore > result.awayScore;
    const isDraw = result.homeScore === result.awayScore;

    const stadiumCapacities = [0, 5000, 15000, 30000, 50000, 60000];
    const currentLvl = gameState.stadiumLevel || 1;
    const capacity = stadiumCapacities[currentLvl];
    const ticketPrice = gameState.ticketPrice || 50;
    const expectedAttendance = Math.floor(capacity * (1 - (ticketPrice - 20)/100));
    const matchInc = Math.max(0, Math.min(capacity, expectedAttendance)) * ticketPrice;
    
    const shirtPrice = gameState.shirtPrice || 80;
    const expectedShirtsSold = Math.floor(capacity * 0.05 * (1 - (shirtPrice - 50)/150));
    const shirtIncome = Math.max(0, expectedShirtsSold) * shirtPrice;

    const kitSuppliers = [
      { name: 'Nuke', bonus: 15000 },
      { name: 'Abidas', bonus: 14000 },
      { name: 'Poma', bonus: 12000 }
    ];
    const kitBonus = kitSuppliers.find(k => k.name === gameState.kitSupplier)?.bonus || 0;

    const fanPrice = gameState.fanMembershipPrice || 30;
    const fanPerks = gameState.fanMembershipPerks;
    const expectedFans = Math.floor(capacity * 0.2 * (fanPerks ? 1.5 : 1) * (1 - (fanPrice - 20)/100));
    const fanIncome = Math.max(0, expectedFans) * fanPrice;
    const fanCost = fanPerks ? Math.max(0, expectedFans) * 10 : 0;
    
    let sponsorBonus = 0;
    let newSponsorProgress = gameState.sponsorProgress || 0;
    let newActiveSponsor = gameState.activeSponsor;
    
    if (newActiveSponsor === 'Giga Cola') {
       sponsorBonus = 150000;
    } else if (isWin && newActiveSponsor) {
       newSponsorProgress++;
       const sponsors: Record<string, { target: number, pay: number }> = { 'AeroLinhas': { target: 5, pay: 200000 }, 'Banco Ouro': { target: 10, pay: 300000 } };
       const sponsorData = sponsors[newActiveSponsor];
       if (sponsorData && newSponsorProgress >= sponsorData.target) {
          sponsorBonus = sponsorData.pay;
          newActiveSponsor = '';
          newSponsorProgress = 0;
       }
    }

    const profit = matchInc + shirtIncome + fanIncome + kitBonus + sponsorBonus - squadWage - fanCost - (currentLvl * 500);

    if (newMode === 'LEAGUE') {
      newLeague = newLeague.map(team => {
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
    }

    let newMessages = [...gameState.messages];
    if (isWin) {
      newMessages.push({
        id: Math.random().toString(),
        sender: 'Diretoria',
        subject: 'Ótima Vitória!',
        body: \`Excelente resultado contra o \${result.opponentName}.\`,
        read: false,
        day: gameState.day
      });
    } else if (!isDraw) {
      newMessages.push({
        id: Math.random().toString(),
        sender: 'Diretoria',
        subject: 'Derrota inaceitável',
        body: \`A torcida está furiosa com o resultado contra o \${result.opponentName}.\`,
        read: false,
        day: gameState.day
      });
    }

    setGameState(prev => ({
      ...prev,
      day: prev.day + 1,
      balance: prev.balance + profit,
      league: newLeague,
      trophies: newTrophies,
      messages: newMessages,
      mode: newMode,
      copaPlayed: newCopaPlayed,
      sponsorProgress: newSponsorProgress,
      activeSponsor: newActiveSponsor
    }));

    let nextOpponentName = '';
    if (newMode === 'COPA') {
       const fictionalCopaTeams = ['Vampires FC', 'Werewolves SC', 'Zombie United', 'Ghost Town FC'];
       nextOpponentName = fictionalCopaTeams[(gameState.day % fictionalCopaTeams.length)];
    } else if (newMode === 'COPA_TERRA') {
       const earthTeams = ['Estrela Azul FC', 'Galaxy Clube', 'Meteoros FC', 'Cometas SC', 'Orbital United', 'Cosmic City', 'Lunar Rovers FC'];
       nextOpponentName = earthTeams[(gameState.day % earthTeams.length)];
    } else if (newMode === 'OLIMPIADAS') {
       const olymTeams = ['Team USA', 'Team Brazil', 'Team Germany', 'Team Japan', 'Team France'];
       nextOpponentName = olymTeams[(gameState.day % olymTeams.length)];
    } else {
       const userTier = gameState.league.find(t => t.name === (gameState.teamName || 'Seu Time'))?.tier || 'A';
       const possibleOpponents = newLeague.filter(t => t.tier === userTier && t.name !== (gameState.teamName || 'Seu Time'));
       nextOpponentName = possibleOpponents[Math.floor(Math.random() * possibleOpponents.length)]?.name || 'Oponente';
    }
    const nextOppStrength = 65 + Math.random() * 20 + (newMode === 'LEAGUE' ? 0 : 10);
    const { generateOpponent } = require('../data'); // Not needed if generateOpponent is imported at top level
    
    // We already have generateOpponent imported in App.tsx
    // So we just call it
  };
`

fs.writeFileSync('src/App.tsx', beforeCode + newLogic + "\n" + afterCode);
