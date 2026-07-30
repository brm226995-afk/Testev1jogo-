const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const regexNav = /<button onClick=\{\(\) => setActiveTab\('FINANCES'\)\}[\s\S]*?<\/button>/;
const replacementNav = `<button onClick={() => setActiveTab('FINANCES')} className={\`p-3 rounded-2xl flex items-center justify-center transition-all \${activeTab === 'FINANCES' ? 'bg-blue-600/20 text-blue-400' : 'text-slate-500 hover:text-slate-300'}\`}>
            <Banknote size={24} strokeWidth={2} />
          </button>
          <button onClick={() => setActiveTab('HIGHLIGHTS')} className={\`p-3 rounded-2xl flex items-center justify-center transition-all \${activeTab === 'HIGHLIGHTS' ? 'bg-blue-600/20 text-blue-400' : 'text-slate-500 hover:text-slate-300'}\`}>
            <Newspaper size={24} strokeWidth={2} />
          </button>`;

code = code.replace(regexNav, replacementNav);

// Add the HIGHLIGHTS view inside renderTab
const renderRegex = /case 'FINANCES':\s*return <div className="z-20 relative bg-gray-900\/95 w-full h-full"><FinanceView gameState=\{gameState\} setGameState=\{setGameState\} squadWage=\{squadWage\} \/><\/div>;/;
const renderReplacement = `case 'FINANCES':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><FinanceView gameState={gameState} setGameState={setGameState} squadWage={squadWage} /></div>;
      case 'HIGHLIGHTS':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full">
            <div className="p-4 bg-gray-900 h-full overflow-y-auto text-white pb-24">
               <h2 className="text-2xl mb-6 text-yellow-400 font-black uppercase">Resumo da Partida</h2>
               {matchHistory.length === 0 ? (
                  <div className="text-gray-400 text-center mt-10">Nenhuma partida jogada ainda.</div>
               ) : (
                  <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-lg">
                     {(() => {
                        const lastMatch = matchHistory[matchHistory.length - 1];
                        return (
                          <>
                           <div className="flex justify-between items-center mb-6 border-b border-slate-700 pb-4">
                              <div className="text-xl font-bold">{gameState.teamName || 'Seu Time'}</div>
                              <div className="text-3xl font-black text-yellow-400 px-4">{lastMatch.homeScore} x {lastMatch.awayScore}</div>
                              <div className="text-xl font-bold">{lastMatch.opponentName}</div>
                           </div>
                           <h3 className="font-bold text-gray-300 mb-4 uppercase text-sm tracking-wider">Momentos Chave</h3>
                           <div className="space-y-4">
                             {lastMatch.events && lastMatch.events.length > 0 ? lastMatch.events.map((evt: any, i: number) => (
                               <div key={i} className="flex gap-4 items-center bg-slate-900 p-3 rounded-lg border border-slate-700">
                                  <div className="font-bold text-yellow-500 w-12">{evt.time}'</div>
                                  <div className="flex-1">
                                    <div className="font-bold text-white flex items-center gap-2">
                                       {evt.type === 'GOAL' && <span>⚽ Gol!</span>}
                                       {evt.type === 'YELLOW_CARD' && <span className="text-yellow-400">🟨 Cartão Amarelo</span>}
                                       {evt.type === 'RED_CARD' && <span className="text-red-500">🟥 Cartão Vermelho</span>}
                                       {evt.type === 'INJURY' && <span className="text-red-400">🚑 Lesão</span>}
                                       - {evt.player}
                                    </div>
                                    <div className="text-sm text-gray-400">{evt.description}</div>
                                  </div>
                               </div>
                             )) : <div className="text-gray-400 text-sm">Sem eventos registrados para esta partida.</div>}
                           </div>
                          </>
                        );
                     })()}
                  </div>
               )}
            </div>
        </div>;`;
code = code.replace(renderRegex, renderReplacement);
fs.writeFileSync('src/App.tsx', code);
