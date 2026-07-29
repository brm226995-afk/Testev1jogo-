const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /case 'DASHBOARD':[\s\S]*?case 'SQUAD':/;

const newDashboard = `case 'DASHBOARD':
        return (
          <div className="flex-1 flex flex-col p-4 z-10 relative overflow-y-auto bg-slate-950 text-slate-100 pb-[120px]">
            {/* Header / Manager Profile */}
            <div className="flex items-center gap-4 mb-6 bg-slate-900/50 p-4 rounded-3xl border border-slate-800 backdrop-blur-sm">
              <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-xl font-black text-white uppercase">{gameState.teamName?.substring(0,3) || 'CFC'}</span>
              </div>
              <div className="flex-1 flex flex-col">
                {isEditingName ? (
                  <input 
                    type="text" 
                    value={tempName || ''} 
                    onChange={e => setTempName(e.target.value)}
                    onBlur={() => { 
                      setIsEditingName(false); 
                      if (tempName) setGameState({...gameState, managerName: tempName.toUpperCase()});
                    }}
                    onKeyDown={e => { 
                      if (e.key === 'Enter') {
                        setIsEditingName(false);
                        if (tempName) setGameState({...gameState, managerName: tempName.toUpperCase()});
                      }
                    }}
                    className="text-2xl font-bold bg-slate-800/80 px-3 py-1.5 rounded-xl w-full outline-none focus:ring-2 focus:ring-blue-500 text-white"
                    autoFocus
                  />
                ) : (
                  <div 
                    className="text-2xl font-bold flex items-center gap-2 cursor-pointer group"
                    onClick={() => { setTempName(gameState.managerName); setIsEditingName(true); }}
                  >
                    <span>{gameState.managerName}</span>
                    <Edit2 size={16} className="text-slate-500 group-hover:text-blue-400 transition-colors" />
                  </div>
                )}
                <span className="text-sm font-medium text-slate-400 uppercase tracking-widest">{gameState.teamName || 'Clube'}</span>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Nível</span>
                <div className="bg-slate-800 text-blue-400 font-black text-xl px-4 py-2 rounded-xl border border-slate-700">
                  57
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 mb-4">
               {/* League Status */}
               <div 
                 className="bg-slate-900/40 rounded-3xl p-5 border border-slate-800 hover:border-slate-700 hover:bg-slate-900/60 transition-all cursor-pointer group"
                 onClick={() => setActiveTab('LEAGUE')}
               >
                 <div className="flex justify-between items-center mb-4">
                   <div className="flex items-center gap-2">
                     <Trophy size={20} className="text-yellow-500" />
                     <h3 className="font-bold text-sm text-slate-300 uppercase tracking-wider">Campeonato</h3>
                   </div>
                   <span className="text-xs font-bold text-slate-500 group-hover:text-blue-400 transition-colors">VER TABELA &rarr;</span>
                 </div>
                 
                 <div className="flex flex-col gap-2">
                   {gameState.league.filter(t => t.tier === (gameState.league.find(l => l.name === (gameState.teamName || 'Seu Time'))?.tier || 'A'))
                      .sort((a,b) => b.points - a.points).slice(0, 4).map((team, idx) => (
                      <div key={team.name} className={\`flex items-center justify-between p-2 rounded-xl transition-colors \${team.name === (gameState.teamName || 'Seu Time') ? 'bg-blue-600/20 border border-blue-500/30' : 'bg-slate-950/50 border border-transparent'}\`}>
                        <div className="flex items-center gap-3">
                          <span className={\`w-5 text-center font-bold text-xs \${team.name === (gameState.teamName || 'Seu Time') ? 'text-blue-400' : 'text-slate-500'}\`}>{idx+1}</span>
                          <span className={\`font-semibold text-sm \${team.name === (gameState.teamName || 'Seu Time') ? 'text-blue-100' : 'text-slate-300'}\`}>{team.name}</span>
                        </div>
                        <div className="flex gap-4">
                           <span className="text-xs font-medium text-slate-500 w-4 text-center">{team.played}</span>
                           <span className="text-sm font-bold text-slate-200 w-6 text-right">{team.points}</span>
                        </div>
                      </div>
                   ))}
                 </div>
               </div>
            </div>

            {/* Grid of Actions */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div onClick={() => setActiveTab('CALENDAR')} className="bg-slate-900/40 rounded-2xl p-4 border border-slate-800 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                <Calendar size={24} className="text-blue-400" />
                <span className="font-bold text-xs text-slate-200 uppercase tracking-wider">Calendário</span>
              </div>
              <div onClick={() => setActiveTab('SCOUTING')} className="bg-slate-900/40 rounded-2xl p-4 border border-slate-800 hover:border-emerald-500/50 hover:bg-emerald-500/10 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                <Search size={24} className="text-emerald-400" />
                <span className="font-bold text-xs text-slate-200 uppercase tracking-wider">Olheiro</span>
              </div>
              <div onClick={() => setActiveTab('STATISTICS')} className="bg-slate-900/40 rounded-2xl p-4 border border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-500/10 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                <span className="text-2xl">📈</span>
                <span className="font-bold text-xs text-slate-200 uppercase tracking-wider">Estatísticas</span>
              </div>
              <div onClick={() => setActiveTab('NEWSPAPER')} className="bg-slate-900/40 rounded-2xl p-4 border border-slate-800 hover:border-amber-500/50 hover:bg-amber-500/10 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                <span className="text-2xl">📰</span>
                <span className="font-bold text-xs text-slate-200 uppercase tracking-wider">Jornal</span>
              </div>
              <div onClick={() => setActiveTab('BOARD')} className="bg-slate-900/40 rounded-2xl p-4 border border-slate-800 hover:border-purple-500/50 hover:bg-purple-500/10 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                <Briefcase size={24} className="text-purple-400" />
                <span className="font-bold text-xs text-slate-200 uppercase tracking-wider">Diretoria</span>
              </div>
              <div onClick={() => setActiveTab('TRAINING')} className="bg-slate-900/40 rounded-2xl p-4 border border-slate-800 hover:border-rose-500/50 hover:bg-rose-500/10 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                <Target size={24} className="text-rose-400" />
                <span className="font-bold text-xs text-slate-200 uppercase tracking-wider">Treino</span>
              </div>
              <div onClick={() => setActiveTab('SOCIAL')} className="bg-slate-900/40 rounded-2xl p-4 border border-slate-800 hover:border-sky-500/50 hover:bg-sky-500/10 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                <MessageSquare size={24} className="text-sky-400" />
                <span className="font-bold text-xs text-slate-200 uppercase tracking-wider">Social</span>
              </div>
              <div onClick={() => setActiveTab('RANKINGS')} className="bg-slate-900/40 rounded-2xl p-4 border border-slate-800 hover:border-fuchsia-500/50 hover:bg-fuchsia-500/10 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                <Trophy size={24} className="text-fuchsia-400" />
                <span className="font-bold text-xs text-slate-200 uppercase tracking-wider">Ranking</span>
              </div>
            </div>
            
            {/* Morale/Confidence Summary */}
            <div className="flex gap-4">
               <div className="flex-1 bg-slate-900/40 rounded-3xl p-4 border border-slate-800 flex items-center justify-between" onClick={() => setActiveTab('STAFF')}>
                  <div>
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Confiança Conselho</div>
                    <div className="flex items-center gap-2 text-emerald-400 font-bold text-lg"><ThumbsUp size={16} /> 71%</div>
                  </div>
               </div>
               <div className="flex-1 bg-slate-900/40 rounded-3xl p-4 border border-slate-800 flex items-center justify-between" onClick={() => setActiveTab('STAFF')}>
                  <div>
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Moral do Elenco</div>
                    <div className="flex items-center gap-2 text-blue-400 font-bold text-lg"><Smile size={16} /> Alta</div>
                  </div>
               </div>
            </div>
          </div>
        );
      case 'SQUAD':`;

code = code.replace(regex, newDashboard);
fs.writeFileSync('src/App.tsx', code);
