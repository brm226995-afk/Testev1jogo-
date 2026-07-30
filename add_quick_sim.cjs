const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// I will just add the button in MATCH_SETUP
const regex = /<span className="text-xs text-green-300\/80 uppercase font-bold mt-1">Assistir como Treinador<\/span>[\s\S]*?<\/div>[\s\S]*?<\/button>/;

const replacement = `<span className="text-xs text-green-300/80 uppercase font-bold mt-1">Assistir como Treinador</span>
                </div>
              </button>
              
              <button 
                onClick={() => {
                   const hScore = Math.floor(Math.random() * 4);
                   const aScore = Math.floor(Math.random() * 3);
                   handleMatchEnd({ homeScore: hScore, awayScore: aScore, opponentName: opponent[0]?.teamName || 'Oponente' });
                }}
                className="relative overflow-hidden bg-gradient-to-r from-blue-900 to-cyan-900 hover:from-blue-800 hover:to-cyan-800 p-5 rounded-2xl shadow-xl flex items-center gap-4 transition-transform hover:-translate-y-1 cursor-pointer border border-blue-400/30 group"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-colors"></div>
                <div className="bg-blue-500/20 p-3 rounded-xl border border-blue-400/30 group-hover:scale-110 transition-transform">
                  <Play size={28} className="text-blue-300" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xl font-black tracking-widest text-white">SIMULAÇÃO RÁPIDA</span>
                  <span className="text-xs text-blue-300/80 uppercase font-bold mt-1">Resultado Imediato</span>
                </div>
              </button>
              
              <button 
                onClick={() => handleSimulateAll()}
                className="relative overflow-hidden bg-gradient-to-r from-purple-900 to-pink-900 hover:from-purple-800 hover:to-pink-800 p-5 rounded-2xl shadow-xl flex items-center gap-4 transition-transform hover:-translate-y-1 cursor-pointer border border-purple-400/30 group"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-colors"></div>
                <div className="bg-purple-500/20 p-3 rounded-xl border border-purple-400/30 group-hover:scale-110 transition-transform">
                  <Play size={28} className="text-purple-300" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xl font-black tracking-widest text-white">SIMULAR TODAS</span>
                  <span className="text-xs text-purple-300/80 uppercase font-bold mt-1">Finalizar Campeonato</span>
                </div>
              </button>`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/App.tsx', code);
