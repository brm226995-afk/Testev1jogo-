const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const simButton = `              <button 
                onClick={() => {
                   // Calculate remaining matches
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
                      
                      const totalMatches = newMode === 'COPA' || newMode === 'COPA_TERRA' || newMode === 'OLIMPIADAS' ? newCopaPlayed : (newLeague.find(t => t.name === (tempState.teamName || 'Seu Time'))?.played || 0);
                      const expectedWin = (totalMatches % 3) !== 2;
                      
                      let homeScore = expectedWin ? 2 : 0;
                      let awayScore = expectedWin ? 0 : 2;
                      const isWin = homeScore > awayScore;
                      const isDraw = homeScore === awayScore;

                      const currentLvl = tempState.stadiumLevel || 1;
                      const capacity = [0, 5000, 15000, 30000, 50000, 80000][currentLvl];
                      const ticketPrice = tempState.ticketPrice || 50;
                      const expectedAttendance = Math.floor(capacity * (1 - (ticketPrice - 20)/100));
                      const matchInc = Math.max(0, Math.min(capacity, expectedAttendance)) * ticketPrice;
                      
                      const shirtPrice = tempState.shirtPrice || 80;
                      const expectedShirtsSold = Math.floor(capacity * 0.05 * (1 - (shirtPrice - 50)/150));
                      const shirtIncome = Math.max(0, expectedShirtsSold) * shirtPrice;

                      const kitSuppliers = [{ name: 'Nuke', bonus: 15000 }, { name: 'Abidas', bonus: 14000 }, { name: 'Poma', bonus: 12000 }];
                      const kitBonus = kitSuppliers.find(k => k.name === tempState.kitSupplier)?.bonus || 0;

                      const fanPrice = tempState.fanMembershipPrice || 30;
                      const fanPerks = tempState.fanMembershipPerks;
                      const expectedFans = Math.floor(capacity * 0.2 * (fanPerks ? 1.5 : 1) * (1 - (fanPrice - 20)/100));
                      const fanIncome = Math.max(0, expectedFans) * fanPrice;
                      const fanCost = fanPerks ? Math.max(0, expectedFans) * 10 : 0;
                      
                      let sponsorBonus = 0;
                      let newSponsorProgress = tempState.sponsorProgress || 0;
                      let newActiveSponsor = tempState.activeSponsor;
                      
                      if (isWin && newActiveSponsor) {
                         newSponsorProgress++;
                         const sponsors = { 'Giga Cola': { target: 3, pay: 100000 }, 'AeroLinhas': { target: 5, pay: 200000 }, 'Banco Ouro': { target: 10, pay: 300000 } };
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
                         balance: tempState.balance + profit,
                         league: newLeague,
                         trophies: newTrophies,
                         mode: newMode,
                         copaPlayed: newCopaPlayed,
                         day: tempState.day + 1,
                         activeSponsor: newActiveSponsor,
                         sponsorProgress: newSponsorProgress,
                         squad: tempState.squad.map(p => {
                            let newRating = p.rating;
                            if (isWin && Math.random() < 0.2) newRating = Math.min(99, newRating + 1);
                            else if (!isWin && !isDraw && Math.random() < 0.1) newRating = Math.max(40, newRating - 1);
                            let newAge = p.age || 20;
                            if ((tempState.day + 1) % 5 === 0) newAge += 1;
                            return { ...p, rating: newRating, age: newAge, value: newRating * 1000, trainedThisMatch: false };
                         })
                      };
                   }
                   setGameState(tempState);
                   setActiveTab('DASHBOARD');
                }}
                className="relative overflow-hidden bg-gradient-to-r from-yellow-900 to-yellow-700 hover:from-yellow-800 hover:to-yellow-600 p-5 rounded-2xl shadow-xl flex items-center gap-4 transition-transform hover:-translate-y-1 cursor-pointer border border-yellow-400/30 group"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full blur-2xl group-hover:bg-yellow-500/20 transition-colors"></div>
                <div className="bg-yellow-500/20 p-3 rounded-xl border border-yellow-400/30 group-hover:scale-110 transition-transform">
                  <Play size={28} className="text-yellow-300" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xl font-black tracking-widest text-white">SIMULAR RESTO DA TEMP</span>
                  <span className="text-xs text-yellow-300/80 uppercase font-bold mt-1">Passar Partidas Instantâneas</span>
                </div>
              </button>`;

code = code.replace(
  '<button \n                 onClick={() => { setIsManual(false); setActiveTab(\'PRE_MATCH_INTERVIEW\'); }}', 
  simButton + '\n              <button \n                 onClick={() => { setIsManual(false); setActiveTab(\'PRE_MATCH_INTERVIEW\'); }}'
);
fs.writeFileSync('src/App.tsx', code);
