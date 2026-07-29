const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldLeftColTarget = `              <div 
                className="bg-green-900/90 text-white p-3 text-xs font-bold flex flex-col justify-between items-start shadow-lg relative border-l-4 border-red-500 cursor-pointer hover:bg-green-800 rounded-r-lg group transition-colors"
                onClick={() => setActiveTab('CALENDAR')}
              >
                <div className="flex w-full justify-between items-center mb-1">
                  <span>CALENDÁRIO</span>
                  <Calendar size={16} className="text-red-400 group-hover:scale-110 transition-transform" />
                </div>
                <div className="text-[10px] text-gray-300 font-normal">Próximos compromissos</div>
              </div>
            </div>`;

const newLeftCol = `              <div 
                className="bg-green-900/90 text-white p-3 text-xs font-bold flex flex-col justify-between items-start shadow-lg relative border-l-4 border-red-500 cursor-pointer hover:bg-green-800 rounded-r-lg group transition-colors"
                onClick={() => setActiveTab('CALENDAR')}
              >
                <div className="flex w-full justify-between items-center mb-1">
                  <span>CALENDÁRIO</span>
                  <Calendar size={16} className="text-red-400 group-hover:scale-110 transition-transform" />
                </div>
                <div className="text-[10px] text-gray-300 font-normal">Próximos compromissos</div>
              </div>
              <div 
                className="bg-[#e8dcb8] text-black p-3 text-xs font-bold flex flex-col justify-between items-start shadow-lg relative border-l-4 border-gray-700 cursor-pointer hover:bg-[#d6c79a] rounded-r-lg group transition-colors"
                onClick={() => setActiveTab('NEWSPAPER')}
              >
                <div className="flex w-full justify-between items-center mb-1">
                  <span>JORNAL</span>
                  <span className="group-hover:scale-110 transition-transform">📰</span>
                </div>
                <div className="text-[10px] text-gray-800 font-normal">Notícias do clube</div>
              </div>
              <div 
                className="bg-indigo-900/90 text-white p-3 text-xs font-bold flex flex-col justify-between items-start shadow-lg relative border-l-4 border-indigo-400 cursor-pointer hover:bg-indigo-800 rounded-r-lg group transition-colors"
                onClick={() => setActiveTab('STATISTICS')}
              >
                <div className="flex w-full justify-between items-center mb-1">
                  <span>ESTATÍSTICAS</span>
                  <span className="group-hover:scale-110 transition-transform">📈</span>
                </div>
                <div className="text-[10px] text-indigo-200 font-normal">Desempenho da equipe</div>
              </div>
            </div>`;

code = code.replace(oldLeftColTarget, newLeftCol);

const oldRightColTarget = `                <div 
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

const newRightCol = `                <div 
                  className="bg-purple-900/90 text-white text-[10px] shadow-lg rounded-lg overflow-hidden border border-purple-500 cursor-pointer hover:bg-purple-800 transition-colors col-span-2 group"
                  onClick={() => setActiveTab('RANKINGS')}
                >
                  <div className="bg-gradient-to-r from-purple-600 to-purple-800 font-bold p-2 flex justify-between items-center relative text-xs">
                    <span>RANKING</span>
                    <Trophy size={14} className="text-purple-200 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="bg-slate-900 bg-purple-900/50 p-2 pl-3 text-gray-300 h-full">Melhores do mundo...</div>
                </div>`;

code = code.replace(oldRightColTarget, newRightCol);

fs.writeFileSync('src/App.tsx', code);
