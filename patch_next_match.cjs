const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldBtn = `<div className="w-full flex justify-between items-center px-2">
               <div className="flex items-center gap-2">
                 <div className="w-8 h-8 bg-green-600 rounded-full border border-white flex justify-center items-center text-white text-[10px] font-bold shadow-md">{gameState.teamName?.substring(0,3).toUpperCase() || 'CFC'}</div>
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

const newBtn = `<div className="w-full flex justify-between items-center px-4 py-2">
               <div className="flex items-center gap-3">
                 <div className="w-12 h-12 bg-green-600 rounded-full border-2 border-white flex justify-center items-center text-white text-xs font-bold shadow-md">{gameState.teamName?.substring(0,3).toUpperCase() || 'CFC'}</div>
                 <span className="font-black text-sm uppercase truncate max-w-[90px]">{gameState.teamName || 'Seu Time'}</span>
               </div>
               
               <div className="flex flex-col items-center text-center">
                  <div className="font-black text-sm text-yellow-400 flex items-center gap-1 bg-black/20 px-3 py-1 rounded-full"><Play size={14} className="fill-current" /> JOGAR</div>
                  <div className="font-bold text-[10px] uppercase text-gray-200 mt-1">{formatDate(nextMatchDate)}</div>
               </div>
               
               <div className="flex items-center gap-3">
                 <span className="font-black text-sm uppercase truncate max-w-[90px] text-right">{opponent[0]?.teamName || 'Oponente'}</span>
                 <div className="w-12 h-12 bg-red-600 rounded-full border-2 border-slate-900 flex justify-center items-center text-white text-xs font-bold shadow-md">{opponent[0]?.teamName?.substring(0,3).toUpperCase() || 'OPP'}</div>
               </div>
            </div>`;

code = code.replace(oldBtn, newBtn);
fs.writeFileSync('src/App.tsx', code);
