const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Replace handleSimulateAll
const simulateStart = code.indexOf('const handleSimulateAll = () => {');
const simulateEnd = code.indexOf('const handleMatchEnd = (result: any) => {');

const newSimulate = `const handleSimulateAll = () => {
    let tempState = JSON.parse(JSON.stringify(gameState));
    const userTeamIdx = tempState.league.findIndex((t:any) => t.name === (tempState.teamName || 'Seu Time'));
    const userTier = tempState.league[userTeamIdx]?.tier || 'A';
    const remaining = 38 - (tempState.league[userTeamIdx]?.played || 0);
    
    if (remaining <= 0) {
       // Start new season
       tempState.league = tempState.league.map((t:any) => ({ ...t, played: 0, points: 0, wins: 0, draws: 0, losses: 0 }));
       setGameState(tempState);
       return;
    }
    
    for (let i = 0; i < remaining; i++) {
       const squadWage = tempState.squad.reduce((acc: any, p: any) => acc + p.wage, 0);
       let newLeague = tempState.league;
       let newTrophies = tempState.trophies;
       
       const currentLvl = tempState.stadiumLevel || 1;
       const capacity = [0, 5000, 15000, 30000, 50000, 60000][currentLvl];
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
       const fanCount = tempState.fanMembershipCount || 500;
       const fanIncome = (fanCount * fanPrice) / 4; 
       const fanCost = fanPerks ? fanIncome * 0.3 : 0;
       
       const sponsors = [
         { name: 'Bebidas Energéticas', pay: 10000, goal: 'Ganhar o jogo' },
         { name: 'Banco Digital', pay: 25000, goal: 'Ganhar de goleada (3+ gols)' },
         { name: 'Bet Apostas', pay: 5000, goal: 'Apenas jogar' }
       ];
       
       let sponsorBonus = 0;
       let newSponsorProgress = tempState.sponsorProgress || 0;
       let newActiveSponsor = tempState.activeSponsor;
       
       // user win logic
       const expectedWin = Math.random() > 0.3;
       const isWin = expectedWin;
       const isDraw = !isWin && Math.random() > 0.5;

       if (newActiveSponsor) {
          if (newActiveSponsor === 'Bet Apostas') { sponsorBonus = 5000; newActiveSponsor = undefined; }
          if (newActiveSponsor === 'Bebidas Energéticas' && isWin) { sponsorBonus = 10000; newActiveSponsor = undefined; }
          if (newActiveSponsor === 'Banco Digital' && isWin && Math.random() > 0.5) { sponsorBonus = 25000; newActiveSponsor = undefined; }
       }
       
       const profit = matchInc + shirtIncome + fanIncome + kitBonus + sponsorBonus - squadWage - fanCost - (currentLvl * 500);

       newLeague = newLeague.map((team:any) => {
         if (team.tier !== userTier) return team;
         if (team.name === (tempState.teamName || 'Seu Time')) {
           return { ...team, played: team.played + 1, points: team.points + (isWin ? 3 : isDraw ? 1 : 0), wins: team.wins + (isWin ? 1 : 0), draws: team.draws + (isDraw ? 1 : 0), losses: team.losses + (!isWin && !isDraw ? 1 : 0) };
         } else {
           const otherWin = Math.random() > 0.6;
           const otherDraw = !otherWin && Math.random() > 0.5;
           return { ...team, played: team.played + 1, points: team.points + (otherWin ? 3 : otherDraw ? 1 : 0), wins: team.wins + (otherWin ? 1 : 0), draws: team.draws + (otherDraw ? 1 : 0), losses: team.losses + (!otherWin && !otherDraw ? 1 : 0) };
         }
       });

       newLeague.sort((a:any, b:any) => b.points - a.points);
       
       tempState = {
         ...tempState,
         balance: tempState.balance + profit,
         day: tempState.day + 1,
         league: newLeague,
         trophies: newTrophies,
         mode: 'LEAGUE',
         sponsorProgress: newSponsorProgress,
         activeSponsor: newActiveSponsor
       };
    }
    
    // Do NOT reset league points here so the user can see the final table!
    // We just set next opponent. 
    // Also generate a match result for the history so they can see the final highlights? 
    // Actually SIMULAR TODAS skips match history generation for all those games to keep it fast, but we can just update the league table.
    
    setGameState(tempState);
    setActiveTab('DASHBOARD');
  };
`;

code = code.substring(0, simulateStart) + newSimulate + code.substring(simulateEnd);
fs.writeFileSync('src/App.tsx', code);
