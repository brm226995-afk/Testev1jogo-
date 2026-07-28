const fs = require('fs');
let code = fs.readFileSync('src/components/MatchEngine.tsx', 'utf8');

code = code.replace(
  "  matchMinutes: number;",
  "  matchMinutes: number;\n  homeName: string;"
);

code = code.replace(
  "export const MatchEngine = ({ homeTeam, awayTeam, isManual, onMatchEnd, matchMinutes, difficulty = 'MEDIUM' }: MatchEngineProps) => {",
  "export const MatchEngine = ({ homeTeam, awayTeam, isManual, onMatchEnd, matchMinutes, difficulty = 'MEDIUM', homeName }: MatchEngineProps) => {"
);

code = code.replace(
  "{homeTeam[0]?.teamName || 'HOME'}",
  "{homeName || 'HOME'}"
);

fs.writeFileSync('src/components/MatchEngine.tsx', code);

let appCode = fs.readFileSync('src/App.tsx', 'utf8');
appCode = appCode.replace(
  "<MatchEngine homeTeam={gameState.squad} awayTeam={opponent} isManual={isManual} onMatchEnd={handleMatchEnd} matchMinutes={matchMinutes} difficulty={difficulty} />",
  "<MatchEngine homeTeam={gameState.squad} awayTeam={opponent} isManual={isManual} onMatchEnd={handleMatchEnd} matchMinutes={matchMinutes} difficulty={difficulty} homeName={gameState.teamName} />"
);
fs.writeFileSync('src/App.tsx', appCode);
