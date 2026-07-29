const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = `                <div 
                  className="bg-purple-900/90 text-white text-[10px] shadow-lg rounded-lg overflow-hidden border border-purple-500 cursor-pointer hover:bg-purple-800 transition-colors group"
                  onClick={() => setActiveTab('RANKINGS')}
                >
                  <div className="bg-gradient-to-r from-purple-600 to-purple-800 font-bold p-2 flex justify-between items-center relative text-xs">
                    <span>RANKING</span>
                    <Trophy size={14} className="text-purple-200 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="bg-slate-900 bg-purple-900/50 p-2 pl-3 text-gray-300 h-full">Melhores do mundo...</div>
                </div>`;

const newButtons = `                <div 
                  className="bg-purple-900/90 text-white text-[10px] shadow-lg rounded-lg overflow-hidden border border-purple-500 cursor-pointer hover:bg-purple-800 transition-colors group"
                  onClick={() => setActiveTab('RANKINGS')}
                >
                  <div className="bg-gradient-to-r from-purple-600 to-purple-800 font-bold p-2 flex justify-between items-center relative text-xs">
                    <span>RANKING</span>
                    <Trophy size={14} className="text-purple-200 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="bg-slate-900 bg-purple-900/50 p-2 pl-3 text-gray-300 h-full">Melhores do mundo...</div>
                </div>
                <div 
                  className="bg-[#e8dcb8] text-black text-[10px] shadow-lg rounded-lg overflow-hidden border border-[#c1b594] cursor-pointer hover:bg-[#d6c79a] transition-colors group"
                  onClick={() => setActiveTab('NEWSPAPER')}
                >
                  <div className="bg-gradient-to-r from-gray-700 to-gray-900 font-bold p-2 flex justify-between items-center relative text-xs text-white">
                    <span>JORNAL</span>
                    <span className="group-hover:scale-110 transition-transform text-white">📰</span>
                  </div>
                  <div className="bg-[#e8dcb8]/80 p-2 pl-3 text-gray-900 h-full font-serif font-bold">Notícias e Entrevistas...</div>
                </div>
                <div 
                  className="bg-indigo-900/90 text-white text-[10px] shadow-lg rounded-lg overflow-hidden border border-indigo-500 cursor-pointer hover:bg-indigo-800 transition-colors group"
                  onClick={() => setActiveTab('STATISTICS')}
                >
                  <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 font-bold p-2 flex justify-between items-center relative text-xs">
                    <span>ESTATÍSTICAS</span>
                    <span className="group-hover:scale-110 transition-transform text-white">📈</span>
                  </div>
                  <div className="bg-slate-900 bg-indigo-900/50 p-2 pl-3 text-gray-300 h-full">Desempenho da equipe...</div>
                </div>`;

code = code.replace(target, newButtons);
fs.writeFileSync('src/App.tsx', code);
