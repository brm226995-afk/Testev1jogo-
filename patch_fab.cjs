const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /\{\/\* Next Game Floating Action Button \(Only on Dashboard\) \*\/\}[\s\S]*?\{\/\* Bottom Navigation \*\/\}/;

const newFAB = `{/* Next Game Floating Action Button (Only on Dashboard) */}
      {activeTab === 'DASHBOARD' && (
        <div className="absolute bottom-24 left-0 w-full px-4 z-20">
          <div 
            className="bg-blue-600 rounded-3xl shadow-xl p-2 flex flex-col items-center justify-between text-white cursor-pointer hover:bg-blue-500 transition-colors border border-blue-400/30 backdrop-blur-md"
            onClick={() => setActiveTab('MATCH_SETUP')}
          >
            <div className="w-full flex justify-between items-center px-4 py-2">
               <div className="flex items-center gap-3">
                 <div className="w-12 h-12 bg-blue-700/50 rounded-2xl flex justify-center items-center text-white text-xs font-bold shadow-inner">{gameState.teamName?.substring(0,3).toUpperCase() || 'CFC'}</div>
                 <span className="font-bold text-sm uppercase truncate max-w-[90px] text-blue-50">{gameState.teamName || 'Seu Time'}</span>
               </div>
               
               <div className="flex flex-col items-center justify-center shrink-0 mx-2">
                 <span className="text-[10px] text-blue-200 uppercase tracking-widest mb-1">Próximo Jogo</span>
                 <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm shadow-inner">
                    <Play size={20} className="text-white ml-0.5" fill="currentColor" />
                 </div>
               </div>
               
               <div className="flex items-center gap-3 justify-end">
                 <span className="font-bold text-sm uppercase truncate text-right max-w-[90px] text-red-50">{opponent[0]?.teamName || 'Oponente'}</span>
                 <div className="w-12 h-12 bg-red-600/50 rounded-2xl flex justify-center items-center text-white text-xs font-bold shadow-inner">{opponent[0]?.teamName?.substring(0,3).toUpperCase() || 'OPP'}</div>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}`;

code = code.replace(regex, newFAB);
fs.writeFileSync('src/App.tsx', code);
