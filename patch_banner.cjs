const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldBanner = `<div className="w-full flex justify-between items-center bg-blue-900/40 rounded-lg p-1.5">
               <div className="flex flex-col items-center flex-1">
                 <div className="w-10 h-10 bg-blue-600 rounded-full border-2 border-white flex justify-center items-center text-white text-xs font-bold shadow-md shadow-black/50 mb-1">{gameState.teamName?.substring(0,3).toUpperCase() || 'CFC'}</div>
                 <span className="font-black text-[10px] uppercase truncate max-w-[90px] text-center">{gameState.teamName || 'Seu Time'}</span>
                 <span className="text-[8px] text-blue-200 mt-0.5">{gameState.league.findIndex(t => t.name === (gameState.teamName || 'Seu Time')) + 1}º Lugar</span>
               </div>
               
               <div className="flex flex-col items-center text-center px-2 flex-1">
                  <div className="font-black text-[10px] drop-shadow-sm text-yellow-400 tracking-wider">PRÓXIMO JOGO</div>
                  <div className="font-bold text-[9px] uppercase text-gray-200 mt-0.5">{formatDate(nextMatchDate)}</div>
                  <div className="bg-white/10 px-2 py-0.5 rounded-full mt-1 font-black text-lg tracking-tighter shadow-inner">
                    <Play size={14} className="inline-block mr-1 -mt-1 fill-current" />
                    JOGAR
                  </div>
               </div>
               
               <div className="flex flex-col items-center flex-1">
                 <div className="w-10 h-10 bg-red-600 rounded-full border-2 border-slate-900 flex justify-center items-center text-white text-xs font-bold shadow-md shadow-black/50 mb-1">{opponent[0]?.teamName?.substring(0,3).toUpperCase() || 'OPP'}</div>
                 <span className="font-black text-[10px] text-center uppercase truncate max-w-[90px]">{opponent[0]?.teamName || 'Oponente'}</span>
                 <span className="text-[8px] text-red-200 mt-0.5">Adversário</span>
               </div>
            </div>`;

const newBanner = `<div className="w-full flex justify-between items-center px-2">
               <div className="flex items-center gap-2">
                 <div className="w-8 h-8 bg-blue-600 rounded-full border border-white flex justify-center items-center text-white text-[10px] font-bold shadow-md">{gameState.teamName?.substring(0,3).toUpperCase() || 'CFC'}</div>
                 <span className="font-black text-xs uppercase truncate max-w-[80px]">{gameState.teamName || 'Seu Time'}</span>
               </div>
               
               <div className="flex flex-col items-center text-center">
                  <div className="font-black text-[10px] text-yellow-400 flex items-center gap-1"><Play size={10} className="fill-current" /> JOGAR</div>
                  <div className="font-bold text-[8px] uppercase text-gray-200">{formatDate(nextMatchDate)}</div>
               </div>
               
               <div className="flex items-center gap-2">
                 <span className="font-black text-xs uppercase truncate max-w-[80px] text-right">{opponent[0]?.teamName || 'Oponente'}</span>
                 <div className="w-8 h-8 bg-red-600 rounded-full border border-slate-900 flex justify-center items-center text-white text-[10px] font-bold shadow-md">{opponent[0]?.teamName?.substring(0,3).toUpperCase() || 'OPP'}</div>
               </div>
            </div>`;

code = code.replace(oldBanner, newBanner);
fs.writeFileSync('src/App.tsx', code);
