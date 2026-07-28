const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Replace match income calculation
const incomeOld = `    const capacity = [0, 5000, 15000, 30000, 50000, 80000][currentLvl];
    const ticketPrice = gameState.ticketPrice || 50;
    const expectedAttendance = Math.floor(capacity * (1 - (ticketPrice - 20)/100));
    const matchInc = Math.max(0, Math.min(capacity, expectedAttendance)) * ticketPrice;
    
    let sponsorBonus = 0;
    let newActiveSponsor = gameState.activeSponsor;`;

const incomeNew = `    const capacity = [0, 5000, 15000, 30000, 50000, 80000][currentLvl];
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
    let newActiveSponsor = gameState.activeSponsor;`;

code = code.replace(incomeOld, incomeNew);

const profitOld = `const profit = matchInc + sponsorBonus - squadWage - (currentLvl * 500);`;
const profitNew = `const profit = matchInc + shirtIncome + fanIncome + kitBonus + sponsorBonus - squadWage - fanCost - (currentLvl * 500);`;
code = code.replace(profitOld, profitNew);

fs.writeFileSync('src/App.tsx', code);
