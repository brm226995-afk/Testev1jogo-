const fs = require('fs');
let code = fs.readFileSync('src/components/MatchEngine.tsx', 'utf8');

const newButtons = `            <div className="flex flex-col items-center gap-4">
              <button 
                onClick={startGame}
                className="bg-green-600 hover:bg-green-500 text-white text-2xl font-black px-8 py-4 rounded-xl shadow-[0_4px_15px_rgba(0,0,0,0.5)] border-b-4 border-green-800 active:border-b-0 active:translate-y-1 transition-all uppercase"
              >
                Iniciar Partida
              </button>
              {onSimulateAll && (
                <button 
                  onClick={onSimulateAll}
                  className="bg-yellow-600 hover:bg-yellow-500 text-white text-lg font-black px-6 py-3 rounded-xl shadow-[0_4px_15px_rgba(0,0,0,0.5)] border-b-4 border-yellow-800 active:border-b-0 active:translate-y-1 transition-all uppercase"
                >
                  Passar Partidas Instantâneas
                </button>
              )}
            </div>`;

const restoredButton = `            <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <button 
              onClick={startGame}
              className="bg-green-600 hover:bg-green-500 text-white text-2xl font-bold px-8 py-4 rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all uppercase"
            >
              Iniciar Partida
            </button>
          </div>`;

code = code.replace(newButtons, restoredButton);

fs.writeFileSync('src/components/MatchEngine.tsx', code);
