const fs = require('fs');

function insertEvents(appCode) {
    // In handleSimulateAll and handleMatchEnd, we need to generate random events based on the score
    // I will write a helper function in App.tsx
    let code = appCode;
    
    if (!code.includes('const generateEvents =')) {
        const helper = `
  const generateEvents = (homeScore: number, awayScore: number, homeTeam: any[], oppName: string) => {
    let evts = [];
    let hGoals = homeScore;
    let aGoals = awayScore;
    for(let i=0; i<hGoals; i++) {
        evts.push({ time: Math.floor(Math.random() * 90) + 1, type: 'GOAL', player: homeTeam[Math.floor(Math.random() * homeTeam.length)]?.name || 'Jogador', description: 'Golaço para o time da casa!' });
    }
    for(let i=0; i<aGoals; i++) {
        evts.push({ time: Math.floor(Math.random() * 90) + 1, type: 'GOAL', player: oppName, description: 'Gol do adversário!' });
    }
    if (Math.random() > 0.5) evts.push({ time: Math.floor(Math.random() * 90) + 1, type: 'YELLOW_CARD', player: homeTeam[Math.floor(Math.random() * homeTeam.length)]?.name || 'Jogador', description: 'Falta dura.' });
    if (Math.random() > 0.8) evts.push({ time: Math.floor(Math.random() * 90) + 1, type: 'INJURY', player: homeTeam[Math.floor(Math.random() * homeTeam.length)]?.name || 'Jogador', description: 'Caiu de mau jeito, substituição.' });
    
    evts.sort((a,b) => a.time - b.time);
    return evts;
  };
`;
        code = code.replace('const handleSimulateAll = () => {', helper + '\n  const handleSimulateAll = () => {');
    }
    return code;
}

let code = fs.readFileSync('src/App.tsx', 'utf8');
code = insertEvents(code);
fs.writeFileSync('src/App.tsx', code);
console.log('App patched');
