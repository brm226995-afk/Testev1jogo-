const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const leagueTableWidget = `              {/* League Table */}
              <div 
                className="bg-green-900/90 text-white text-[10px] shadow-lg rounded-lg overflow-hidden mt-2 cursor-pointer hover:bg-green-800 transition-colors border border-red-500"
                onClick={() => setActiveTab('LEAGUE')}
              >
                <div className="bg-gradient-to-r from-red-600 to-red-800 font-bold p-2 flex justify-between items-center text-xs text-white">
                  <span>CAMPEONATO</span>
                  <Trophy size={14} className="text-yellow-400" />
                </div>
                <div className="flex flex-col bg-slate-900">
                  <div className="flex justify-between px-2 py-1 bg-slate-800 font-bold text-[9px] text-gray-400 uppercase">
                    <span className="w-4">#</span>
                    <span className="flex-1">Clube</span>
                    <span className="w-6 text-center">J</span>
                    <span className="w-6 text-center">Pts</span>
                  </div>
                  {gameState.league.filter(t => t.tier === (gameState.league.find(l => l.name === (gameState.teamName || 'Seu Time'))?.tier || 'A'))
                    .sort((a,b) => b.points - a.points).slice(0, 5).map((team, idx) => (
                    <div key={team.name} className={\`flex justify-between items-center px-2 py-1.5 border-b border-slate-800 \${team.name === (gameState.teamName || 'Seu Time') ? 'font-bold bg-green-900' : ''}\`}>
                      <span className={\`\${team.name === (gameState.teamName || 'Seu Time') ? 'text-white' : 'text-gray-400'} w-4\`}>{idx+1}</span>
                      <span className={\`\${team.name === (gameState.teamName || 'Seu Time') ? 'text-white' : 'text-gray-300'} flex-1 truncate pr-1\`}>{team.name}</span>
                      <span className="text-gray-400 w-6 text-center">{team.played}</span>
                      <span className="text-white font-bold w-6 text-center">{team.points}</span>
                    </div>
                  ))}
                </div>
              </div>`;

// Remove from right column
code = code.replace(leagueTableWidget, "");

// Add to left column before CALENDAR
const leftColumnTarget = `              <div 
                className="bg-green-900/90 text-white p-3 text-xs font-bold flex flex-col justify-between items-start shadow-lg relative border-l-4 border-red-500 cursor-pointer hover:bg-green-800 rounded-r-lg group transition-colors"
                onClick={() => setActiveTab('SCOUTING')}
              >`;

code = code.replace(leftColumnTarget, leagueTableWidget + "\n" + leftColumnTarget);

fs.writeFileSync('src/App.tsx', code);
