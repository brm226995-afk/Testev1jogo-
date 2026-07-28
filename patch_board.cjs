const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const newTabs = `type Tab = 'DASHBOARD' | 'SQUAD' | 'TRANSFERS' | 'FINANCES' | 'MATCH_SETUP' | 'PRE_MATCH_INTERVIEW' | 'MATCH_PLAY' | 'POST_MATCH_INTERVIEW' | 'MESSAGES' | 'LEAGUE' | 'CALENDAR' | 'SCOUTING' | 'FUNDS' | 'STAFF' | 'TROPHY' | 'PLAYER_HUB' | 'TRAINING' | 'SOCIAL' | 'BOARD' | 'RANKINGS';`;

code = code.replace(/type Tab = 'DASHBOARD'.*?;/, newTabs);

const importAdd = `import { RankingsView } from './components/RankingsView';`;
code = code.replace("import { TrainingView } from './components/TrainingView';", "import { TrainingView } from './components/TrainingView';\n" + importAdd);

const caseAdd = `      case 'RANKINGS':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><RankingsView gameState={gameState} /></div>;
      case 'BOARD':`;

code = code.replace("case 'BOARD':", caseAdd);

fs.writeFileSync('src/App.tsx', code);
