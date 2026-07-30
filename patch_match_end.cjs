const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Replace setMatchHistory(prev => [...prev, result]) with events
const regex = /setMatchHistory\(\s*prev\s*=>\s*\[\.\.\.prev,\s*result\]\s*\);/;
const replacement = `
    if (!result.events) {
       result.events = generateEvents(result.homeScore, result.awayScore, gameState.squad, result.opponentName);
    }
    setMatchHistory(prev => [...prev, result]);
`;
code = code.replace(regex, replacement);
fs.writeFileSync('src/App.tsx', code);
