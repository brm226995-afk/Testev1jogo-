const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  "type Tab = 'DASHBOARD' | 'SQUAD' | 'TRANSFERS' | 'FINANCES' | 'MATCH_SETUP' | 'PRE_MATCH_INTERVIEW' | 'MATCH_PLAY' | 'POST_MATCH_INTERVIEW' | 'MESSAGES' | 'LEAGUE' | 'CALENDAR' | 'SCOUTING' | 'FUNDS' | 'STAFF' | 'TROPHY' | 'PLAYER_HUB' | 'TRAINING';",
  "type Tab = 'DASHBOARD' | 'SQUAD' | 'TRANSFERS' | 'FINANCES' | 'MATCH_SETUP' | 'PRE_MATCH_INTERVIEW' | 'MATCH_PLAY' | 'POST_MATCH_INTERVIEW' | 'MESSAGES' | 'LEAGUE' | 'CALENDAR' | 'SCOUTING' | 'FUNDS' | 'STAFF' | 'TROPHY' | 'PLAYER_HUB' | 'TRAINING' | 'SOCIAL' | 'BOARD';"
);

fs.writeFileSync('src/App.tsx', code);
