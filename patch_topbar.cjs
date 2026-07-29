const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /\{\/\* Top Bar \*\/\}[\s\S]*?\{\/\* Main Content Area \*\/\}/;

const newTopBar = `{/* Top Bar */}
      <div className="bg-slate-950/80 backdrop-blur-md text-white p-4 flex justify-between items-center z-20 border-b border-slate-800">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <Calendar size={14} className="text-blue-400" />
            <span className="text-sm font-bold text-slate-200">Ano {Math.floor(gameState.day / 82) + 1}</span>
          </div>
          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-0.5">Dia {gameState.day % 82 + 1}</span>
        </div>
        
        <div className="flex items-center gap-3">
           {/* Fans */}
            <div className="bg-slate-900 rounded-xl flex items-center px-3 py-1.5 border border-slate-800">
              <Users size={14} className="text-blue-400 mr-2"/>
              <span className="text-xs font-semibold text-slate-300">{gameState.fans.toLocaleString()}</span>
            </div>
            
            {/* Coins */}
            <div 
              className="bg-emerald-500/10 rounded-xl flex items-center px-3 py-1.5 border border-emerald-500/30 cursor-pointer hover:bg-emerald-500/20 transition-all"
              onClick={() => {
                 if (window.confirm('Deseja injetar 500.000 no fundo disponível?')) {
                    setGameState(prev => ({ ...prev, balance: prev.balance + 500000 }));
                 }
              }}
              title="Injetar Fundos"
            >
              <Coins size={14} className="text-emerald-400 mr-2"/>
              <span className="text-xs font-bold text-emerald-400">\${gameState.balance.toLocaleString()}</span>
            </div>
        </div>
      </div>

      {/* Main Content Area */}`;

code = code.replace(regex, newTopBar);
fs.writeFileSync('src/App.tsx', code);
