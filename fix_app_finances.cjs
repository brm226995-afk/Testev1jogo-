const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const replacementTarget = `    let sponsorBonus = 0;
    let newSponsorProgress = gameState.sponsorProgress || 0;`;

const variables = `    const shirtPrice = gameState.shirtPrice || 80;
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
    let newSponsorProgress = gameState.sponsorProgress || 0;`;

code = code.replace(replacementTarget, variables);
fs.writeFileSync('src/App.tsx', code);
