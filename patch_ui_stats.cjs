const fs = require('fs');
let code = fs.readFileSync('src/components/MatchEngine.tsx', 'utf8');

const oldHeader = `<div className="flex justify-between w-full max-w-[800px] mb-4 text-white text-2xl font-bold font-mono z-10">
        <div className="text-green-400">HOME {score.home}</div>
        <div>TIME: {time}'</div>
        <div className="text-red-400">{score.away} AWAY</div>
      </div>`;

const newHeader = `<div className="w-full max-w-[800px] mb-2 flex flex-col gap-2 z-10">
        <div className="flex justify-between text-white text-2xl font-bold font-mono">
          <div className="text-green-400">HOME {score.home}</div>
          <div>TIME: {time}'</div>
          <div className="text-red-400">{score.away} AWAY</div>
        </div>
        <div className="flex justify-between text-xs text-gray-300 font-mono bg-black/30 p-2 rounded">
          <div className="flex flex-col items-center">
            <span>Posse: {matchStats.homePossession}%</span>
            <span>Chutes: {matchStats.homeShots}</span>
            <span>Passes: {matchStats.homePasses}</span>
          </div>
          <div className="flex flex-col items-center font-bold text-yellow-500 justify-center text-[10px] uppercase">
            <span>Estatísticas da Partida</span>
          </div>
          <div className="flex flex-col items-center">
            <span>Posse: {matchStats.awayPossession}%</span>
            <span>Chutes: {matchStats.awayShots}</span>
            <span>Passes: {matchStats.awayPasses}</span>
          </div>
        </div>
      </div>`;

code = code.replace(oldHeader, newHeader);
fs.writeFileSync('src/components/MatchEngine.tsx', code);
