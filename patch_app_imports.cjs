const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const importsToAdd = `import { NewspaperView } from './components/NewspaperView';
import { StatisticsView } from './components/StatisticsView';\n`;

code = code.replace("import { PlayerHubView } from './components/PlayerHubView';", "import { PlayerHubView } from './components/PlayerHubView';\n" + importsToAdd);

const tabsTarget = `      case 'TROPHY':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><TrophyView gameState={gameState} /></div>;`;

const newTabs = `      case 'NEWSPAPER':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><NewspaperView gameState={gameState} matchHistory={matchHistory} /></div>;
      case 'STATISTICS':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><StatisticsView gameState={gameState} matchHistory={matchHistory} /></div>;
      case 'TROPHY':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><TrophyView gameState={gameState} /></div>;`;

code = code.replace(tabsTarget, newTabs);

fs.writeFileSync('src/App.tsx', code);
