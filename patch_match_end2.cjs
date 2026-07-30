const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const matchEndStart = code.indexOf('const handleMatchEnd = (result: any) => {');
const messagesStart = code.indexOf('let newMessages = [...gameState.messages];', matchEndStart);

const newMatchEnd = `const handleMatchEnd = (result: any) => {
    let newLeague = [...gameState.league];
    let newTrophies = [...gameState.trophies];
    
    const userTeamIdx = newLeague.findIndex(t => t.name === (gameState.teamName || 'Seu Time'));
    const userTeam = newLeague[userTeamIdx];
    const userTier = userTeam?.tier || 'A';
    const totalMatches = userTeam?.played || 0;
    
    // If season is already over (38 games), reset for new season BEFORE recording this match!
    if (totalMatches >= 38) {
       const leagueA = newLeague.filter(t => t.tier === 'A').sort((a, b) => b.points - a.points);
       const leagueB = newLeague.filter(t => t.tier === 'B').sort((a, b) => b.points - a.points);
       
       if (leagueA[0].name === (gameState.teamName || 'Seu Time')) {
          newTrophies.push(\`Campeão Série A (Ano \${Math.floor(gameState.day/38) + 1}) - \${leagueA[0].points} pts\`);
       } else if (leagueB[0].name === (gameState.teamName || 'Seu Time')) {
          newTrophies.push(\`Campeão Série B (Ano \${Math.floor(gameState.day/38) + 1}) - \${leagueB[0].points} pts\`);
       }

       const relegatedFromA = leagueA.slice(-4);
       const promotedFromB = leagueB.slice(0, 3);
       relegatedFromA.forEach(t => t.tier = 'B');
       promotedFromB.forEach(t => t.tier = 'A');
       
       newLeague = newLeague.map(t => ({ ...t, played: 0, points: 0, wins: 0, draws: 0, losses: 0 }));
    }

    const isWin = result.homeScore > result.awayScore;
    const isDraw = result.homeScore === result.awayScore;

    const squadWage = gameState.squad.reduce((acc, p) => acc + p.wage, 0);
    const currentLvl = gameState.stadiumLevel || 1;
    const capacity = [0, 5000, 15000, 30000, 50000, 60000][currentLvl];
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
    const fanCount = gameState.fanMembershipCount || 500;
    const fanIncome = (fanCount * fanPrice) / 4; 
    const fanCost = fanPerks ? fanIncome * 0.3 : 0;

    let sponsorBonus = 0;
    let newSponsorProgress = gameState.sponsorProgress || 0;
    let newActiveSponsor = gameState.activeSponsor;

    if (newActiveSponsor) {
       if (newActiveSponsor === 'Bet Apostas') { sponsorBonus = 5000; newActiveSponsor = undefined; }
       if (newActiveSponsor === 'Bebidas Energéticas' && isWin) { sponsorBonus = 10000; newActiveSponsor = undefined; }
       if (newActiveSponsor === 'Banco Digital' && (result.homeScore - result.awayScore >= 3)) { sponsorBonus = 25000; newActiveSponsor = undefined; }
    }

    const profit = matchInc + shirtIncome + fanIncome + kitBonus + sponsorBonus - squadWage - fanCost - (currentLvl * 500);

    newLeague = newLeague.map(team => {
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
      } else if (team.name === result.opponentName) {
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

    newLeague.sort((a, b) => b.points - a.points);
    
    `;

code = code.substring(0, matchEndStart) + newMatchEnd + code.substring(messagesStart);

fs.writeFileSync('src/App.tsx', code);
