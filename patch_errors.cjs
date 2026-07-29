const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Revert setMarket injection everywhere except TransferView
code = code.replace(/setGameState=\{setGameState\}\s*setMarket=\{setMarket\}\s*\/>/g, 'setGameState={setGameState} />');
code = code.replace(/<TransferView([^>]*)setGameState=\{setGameState\}\s*\/>/g, '<TransferView$1setGameState={setGameState} setMarket={setMarket} />');

// Fix handleSimulateAll league update (lines around 228-236)
const simLeagueReg = /if \(team\.name === \(tempState\.teamName \|\| 'Seu Time'\)\) \{[\s\S]*?\} else if \(team\.name === result\.opponentName\) \{[\s\S]*?\} else \{/g;
code = code.replace(simLeagueReg, `if (team.name === (tempState.teamName || 'Seu Time')) {
                            return { ...team, played: team.played + 1, points: team.points + (isWin ? 3 : isDraw ? 1 : 0), wins: team.wins + (isWin ? 1 : 0), draws: team.draws + (isDraw ? 1 : 0), losses: team.losses + (!isWin && !isDraw ? 1 : 0) };
                          } else {`);

// Remove winBonus
const winBonusReg = /\+ winBonus/g;
code = code.replace(winBonusReg, '');

// Re-add onSimulateAll to MatchEngine props in MatchEngine.tsx
// I will patch MatchEngine later. For now let's remove it if it was added by mistake? No, wait, in App.tsx:
// <MatchEngine ... onSimulateAll={handleSimulateAll} />
// Let's remove onSimulateAll from App.tsx since it's not defined in MatchEngineProps
code = code.replace(/onSimulateAll=\{handleSimulateAll\}\s*\/>/g, '/>');

fs.writeFileSync('src/App.tsx', code);

let typesCode = fs.readFileSync('src/types.ts', 'utf8');
typesCode = typesCode.replace(/teamName\?: string;/, "teamName?: string;\n  stadiumName?: string;");
fs.writeFileSync('src/types.ts', typesCode);
