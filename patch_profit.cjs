const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldProfit = `    const profit = sponsorIncome + matchIncome - squadWage - 500;
    const isWin = result.homeScore > result.awayScore;
    const isDraw = result.homeScore === result.awayScore;
    const winBonus = isWin ? 2000 : isDraw ? 500 : 0;`;

const newProfit = `    const isWin = result.homeScore > result.awayScore;
    const isDraw = result.homeScore === result.awayScore;
    const winBonus = isWin ? 2000 : isDraw ? 500 : 0;
    
    const stadiumCapacities = [0, 5000, 15000, 30000, 50000, 80000];
    const currentLvl = gameState.stadiumLevel || 1;
    const capacity = stadiumCapacities[currentLvl];
    const ticketPrice = gameState.ticketPrice || 50;
    const expectedAttendance = Math.floor(capacity * (1 - (ticketPrice - 20)/100));
    const matchInc = Math.max(0, Math.min(capacity, expectedAttendance)) * ticketPrice;
    
    let sponsorBonus = 0;
    let newSponsorProgress = gameState.sponsorProgress || 0;
    let newActiveSponsor = gameState.activeSponsor;
    
    if (isWin && newActiveSponsor) {
       newSponsorProgress++;
       const sponsors = { 'Giga Cola': { target: 3, pay: 100000 }, 'AeroLinhas': { target: 5, pay: 200000 }, 'Banco Ouro': { target: 10, pay: 300000 } };
       const sponsorData = sponsors[newActiveSponsor as keyof typeof sponsors];
       if (sponsorData && newSponsorProgress >= sponsorData.target) {
          sponsorBonus = sponsorData.pay;
          newActiveSponsor = '';
          newSponsorProgress = 0;
       }
    }

    const profit = matchInc + sponsorBonus - squadWage - (currentLvl * 500);`;

code = code.replace(oldProfit, newProfit);

const oldSetGameState = `        messages: newMessages,
        mode: newMode,
        copaPlayed: newCopaPlayed
      });`;
      
const newSetGameState = `        messages: newMessages,
        mode: newMode,
        copaPlayed: newCopaPlayed,
        activeSponsor: newActiveSponsor,
        sponsorProgress: newSponsorProgress
      });`;

code = code.replace(oldSetGameState, newSetGameState);

// Also remove `const sponsorIncome = 2000; const matchIncome = 3500;`
code = code.replace("  const sponsorIncome = 2000;\n  const matchIncome = 3500;\n", "");

fs.writeFileSync('src/App.tsx', code);
