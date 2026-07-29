const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// For handleSimulateAll
const simulateSponsorReg = /let sponsorBonus = 0;[\s\n]*let newSponsorProgress = tempState\.sponsorProgress \|\| 0;[\s\n]*let newActiveSponsor = tempState\.activeSponsor;[\s\n]*if \(isWin && newActiveSponsor\) \{[\s\S]*?newActiveSponsor = '';\s*newSponsorProgress = 0;\s*\}\s*\}/;

const simulateSponsorRep = `let sponsorBonus = 0;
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
                      }`;

code = code.replace(simulateSponsorReg, simulateSponsorRep);

// For handleMatchEnd
const matchEndSponsorReg = /let sponsorBonus = 0;[\s\n]*let newSponsorProgress = gameState\.sponsorProgress \|\| 0;[\s\n]*let newActiveSponsor = gameState\.activeSponsor;[\s\n]*if \(isWin && newActiveSponsor\) \{[\s\S]*?newActiveSponsor = '';\s*newSponsorProgress = 0;\s*\}\s*\}/;

const matchEndSponsorRep = `let sponsorBonus = 0;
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
    }`;

code = code.replace(matchEndSponsorReg, matchEndSponsorRep);

fs.writeFileSync('src/App.tsx', code);
