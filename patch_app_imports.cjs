const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  "import { CalendarView } from './components/CalendarView';",
  "import { CalendarView } from './components/CalendarView';\nimport { SocialView } from './components/SocialView';\nimport { BoardView } from './components/BoardView';"
);

code = code.replace(
  "case 'CALENDAR':\n        return <div className=\"z-20 relative bg-gray-900/95 w-full h-full\"><CalendarView matchHistory={matchHistory} currentDay={gameState.day} /></div>;",
  "case 'CALENDAR':\n        return <div className=\"z-20 relative bg-gray-900/95 w-full h-full\"><CalendarView matchHistory={matchHistory} currentDay={gameState.day} /></div>;\n      case 'SOCIAL':\n        return <div className=\"z-20 relative bg-gray-900/95 w-full h-full\"><SocialView gameState={gameState} setGameState={setGameState} /></div>;\n      case 'BOARD':\n        return <div className=\"z-20 relative bg-gray-900/95 w-full h-full\"><BoardView gameState={gameState} setGameState={setGameState} /></div>;"
);

fs.writeFileSync('src/App.tsx', code);
