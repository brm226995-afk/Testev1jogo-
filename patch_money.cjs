const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldMoney = `            {/* Coins */}
            <div className="bg-gradient-to-r from-orange-600 to-yellow-500 rounded flex-1 flex items-center px-1.5 py-1 shadow relative">
              <div className="bg-orange-300 rounded-full p-0.5 mr-1"><Coins size={12} className="text-orange-700"/></div>
              <span className="text-xs truncate font-bold">{gameState.balance.toLocaleString()}</span>
              <div className="absolute -top-1 -right-1 bg-yellow-400 text-black text-[8px] w-3 h-3 flex items-center justify-center font-black">+</div>
            </div>`;

const newMoney = `            {/* Coins */}
            <div 
              className="bg-gradient-to-r from-orange-600 to-yellow-500 rounded flex-1 flex items-center px-1.5 py-1 shadow relative cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => {
                 if (window.confirm('Deseja injetar 500.000 no fundo disponível?')) {
                    setGameState(prev => ({ ...prev, balance: prev.balance + 500000 }));
                 }
              }}
              title="Injetar Fundos"
            >
              <div className="bg-orange-300 rounded-full p-0.5 mr-1"><Coins size={12} className="text-orange-700"/></div>
              <span className="text-xs truncate font-bold">{gameState.balance.toLocaleString()}</span>
              <div className="absolute -top-1 -right-1 bg-yellow-400 text-black text-[8px] w-3 h-3 flex items-center justify-center font-black">+</div>
            </div>`;

code = code.replace(oldMoney, newMoney);
fs.writeFileSync('src/App.tsx', code);
