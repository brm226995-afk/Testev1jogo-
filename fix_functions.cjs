const fs = require('fs');

let code = fs.readFileSync('src/App.tsx', 'utf8');

const simStart = code.indexOf('const handleSimulateAll = () => {');
const endMarker = code.indexOf('const unreadMessagesCount =');

if (simStart === -1 || endMarker === -1) {
  console.log("Could not find markers", simStart, endMarker);
  process.exit(1);
}

const beforeCode = code.substring(0, simStart);
const afterCode = code.substring(endMarker);

const newCode = `const handleSimulateAll = () => {
    const remaining = gameState.mode === 'COPA' ? 44 - (gameState.copaPlayed || 0) : 
                      gameState.mode === 'COPA_TERRA' ? 70 - (gameState.copaPlayed || 0) :
                      gameState.mode === 'OLIMPIADAS' ? 10 - (gameState.copaPlayed || 0) :
                      38 - (gameState.league.find(t => t.name === (gameState.teamName || 'Seu Time'))?.played || 0);
    
    let tempState = JSON.parse(JSON.stringify(gameState));
    
    for (let i = 0; i < remaining; i++) {
       const squadWage = tempState.squad.reduce((acc: any, p: any) => acc + p.wage, 0);
       let newLeague = tempState.league;
       let newTrophies = tempState.trophies;
       let newMode = tempState.mode || 'LEAGUE';
       let newCopaPlayed = tempState.copaPlayed || 0;
       
       const totalMatches = newMode === 'COPA' || newMode === 'COPA_TERRA' || newMode === 'OLIMPIADAS' ? newCopaPlayed : (newLeague.find((t:any) => t.name === (tempState.teamName || 'Seu Time'))?.played || 0);
       const expectedWin = (totalMatches % 3) !== 2;
       
       const isWin = expectedWin;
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
         newLeague = newLeague.map((team:any) => {
           const userTier = tempState.league.find((t:any) => t.name === (tempState.teamName || 'Seu Time'))?.tier || 'A';
           if (team.tier !== userTier) return team;
           
           if (team.name === (tempState.teamName || 'Seu Time')) {
             return { ...team, played: team.played + 1, points: team.points + (isWin ? 3 : isDraw ? 1 : 0), wins: team.wins + (isWin ? 1 : 0), draws: team.draws + (isDraw ? 1 : 0), losses: team.losses + (!isWin && !isDraw ? 1 : 0) };
           } else {
             const isWinBot = Math.random() > 0.5;
             const isDrawBot = !isWinBot && Math.random() > 0.5;
             return { ...team, played: team.played + 1, points: team.points + (isWinBot ? 3 : isDrawBot ? 1 : 0), wins: team.wins + (isWinBot ? 1 : 0), draws: team.draws + (isDrawBot ? 1 : 0), losses: team.losses + (!isWinBot && !isDrawBot ? 1 : 0) };
           }
         });

         const userTeamData = newLeague.find((t:any) => t.name === (tempState.teamName || 'Seu Time'));
         if (userTeamData && userTeamData.played >= 38) {
           const leagueA = newLeague.filter((t:any) => t.tier === 'A').sort((a:any, b:any) => b.points - a.points);
           if (leagueA[0].name === (tempState.teamName || 'Seu Time')) { 
              newTrophies.push(\`Campeão Série A (Ano \${Math.floor(tempState.day/38) + 1}) - \${leagueA[0].points} pts\`);
           }
           newLeague = newLeague.map((t:any) => ({ ...t, played: 0, points: 0, wins: 0, draws: 0, losses: 0 }));
           newMode = 'COPA';
           newCopaPlayed = 0;
         } else {
           newLeague.sort((a:any, b:any) => b.points - a.points);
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

    const totalMatches = newMode === 'COPA' || newMode === 'COPA_TERRA' || newMode === 'OLIMPIADAS' ? newCopaPlayed : (newLeague.find(t => t.name === (gameState.teamName || 'Seu Time'))?.played || 0);
    const expectedWin = (totalMatches % 3) !== 2;
    
    if (expectedWin && result.homeScore <= result.awayScore) {
       result.homeScore = result.awayScore + 1 + Math.floor(Math.random() * 3);
    } else if (!expectedWin && result.homeScore >= result.awayScore) {
       result.awayScore = result.homeScore + 1 + Math.floor(Math.random() * 2);
    }

    setMatchHistory(prev => [...prev, result]);

    const isWin = result.homeScore > result.awayScore;
    const isDraw = result.homeScore === result.awayScore;
    
    const squadWage = gameState.squad.reduce((acc, p) => acc + p.wage, 0);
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
      const newPlayer = generatePlayer(70 + Math.random() * 10);
      newMessages.push({
        id: Math.random().toString(),
        sender: 'Diretoria',
        subject: 'Ótima Vitória! Recomendações',
        body: \`Excelente resultado contra o \${result.opponentName}. Como prêmio, nossos olheiros indicaram um jogador que pode reforçar o time: \${newPlayer.name} (OVR \${newPlayer.rating}). Ele foi adicionado ao mercado de transferências.\`,
        read: false,
        day: gameState.day
      });
      setMarket(prev => [newPlayer, ...prev]);
    } else if (!isDraw) {
      newMessages.push({
        id: Math.random().toString(),
        sender: 'Diretoria',
        subject: 'Derrota inaceitável',
        body: \`A torcida está furiosa com o resultado contra o \${result.opponentName}. Precisamos rever nossa tática e talvez investir em novos jogadores no mercado.\`,
        read: false,
        day: gameState.day
      });
    }

    let eventMessage = null;
    let eventBalanceMod = 0;
    if (Math.random() < 0.2) {
       const eventTypes = [
         { title: "Lesão Grave!", desc: "Um de seus jogadores machucou o joelho.", type: "BAD", balance: -5000 },
         { title: "Escândalo na Mídia!", desc: "Jogador foi pego na balada. Multa aplicada.", type: "BAD", balance: -15000 },
         { title: "Mudança de Presidente!", desc: "Novo presidente assumiu e injetou fundos no clube!", type: "GOOD", balance: 50000 },
         { title: "Novo Patrocinador!", desc: "Uma empresa local ofereceu um patrocínio extra.", type: "GOOD", balance: 25000 }
       ];
       const evt = eventTypes[Math.floor(Math.random() * eventTypes.length)];
       eventBalanceMod = evt.balance;
       newMessages.push({
         id: Math.random().toString(),
         sender: 'Notícias do Clube',
         subject: evt.title,
         body: evt.desc + (evt.balance > 0 ? \` Bônus de €\${evt.balance}\` : \` Prejuízo de €\${Math.abs(evt.balance)}\`),
         read: false,
         day: gameState.day
       });
    }

    setGameState(prev => ({
      ...prev,
      day: prev.day + 1,
      balance: prev.balance + profit + eventBalanceMod,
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
       const olympicTeams = ['Seleção Branca', 'Seleção Azul', 'Seleção Vermelha', 'Seleção Amarela', 'Seleção Verde'];
       nextOpponentName = olympicTeams[(gameState.day % olympicTeams.length)];
    } else {
       const fictionalBrazilianTeams = ['Flamengo', 'Palmeiras', 'São Paulo', 'Corinthians', 'Fluminense', 'Grêmio', 'Atlético Mineiro', 'Internacional', 'Cruzeiro', 'Santos', 'Botafogo', 'Vasco', 'Athletico-PR', 'Bahia', 'Fortaleza', 'Ceará', 'Goiás', 'Coritiba', 'Sport', 'Vitória'];
       nextOpponentName = fictionalBrazilianTeams[(gameState.day % fictionalBrazilianTeams.length)];
    }
    const opp = generateOpponent(Math.min(90, 55 + gameState.day));
    opp[0].teamName = nextOpponentName;
    setOpponent(opp);
    setActiveTab('POST_MATCH_INTERVIEW');
  };

  `;

fs.writeFileSync('src/App.tsx', beforeCode + newCode + afterCode);
