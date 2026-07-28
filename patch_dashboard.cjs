const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const boardTarget = `                <div 
                  className="bg-yellow-900/90 text-white text-[10px] shadow-lg rounded-lg overflow-hidden border border-yellow-500 cursor-pointer hover:bg-yellow-800 transition-colors group col-span-2"
                  onClick={() => setActiveTab('BOARD')}
                >
                  <div className="bg-gradient-to-r from-yellow-600 to-yellow-800 font-bold p-2 flex justify-between items-center relative text-xs">
                    <span>DIRETORIA</span>
                    <Briefcase size={14} className="text-yellow-200 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="bg-slate-900 bg-yellow-900/50 p-2 pl-3 text-gray-300">Solicitar fundos e ver convocações...</div>
                </div>`;

const newButtons = `                <div 
                  className="bg-yellow-900/90 text-white text-[10px] shadow-lg rounded-lg overflow-hidden border border-yellow-500 cursor-pointer hover:bg-yellow-800 transition-colors group"
                  onClick={() => setActiveTab('BOARD')}
                >
                  <div className="bg-gradient-to-r from-yellow-600 to-yellow-800 font-bold p-2 flex justify-between items-center relative text-xs">
                    <span>DIRETORIA</span>
                    <Briefcase size={14} className="text-yellow-200 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="bg-slate-900 bg-yellow-900/50 p-2 pl-3 text-gray-300 h-full">Gerir o clube...</div>
                </div>

                <div 
                  className="bg-purple-900/90 text-white text-[10px] shadow-lg rounded-lg overflow-hidden border border-purple-500 cursor-pointer hover:bg-purple-800 transition-colors group"
                  onClick={() => setActiveTab('RANKINGS')}
                >
                  <div className="bg-gradient-to-r from-purple-600 to-purple-800 font-bold p-2 flex justify-between items-center relative text-xs">
                    <span>RANKING</span>
                    <Trophy size={14} className="text-purple-200 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="bg-slate-900 bg-purple-900/50 p-2 pl-3 text-gray-300 h-full">Melhores do mundo...</div>
                </div>`;

code = code.replace(boardTarget, newButtons);
fs.writeFileSync('src/App.tsx', code);
