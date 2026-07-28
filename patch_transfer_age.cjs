const fs = require('fs');
let code = fs.readFileSync('src/components/TransferView.tsx', 'utf8');

const oldMarketItem = `<span className="text-lg">{player.rating}</span>
                    </div>
                    <div>
                      <div className="font-black text-lg text-white">{player.name}</div>
                      <div className="text-[10px] text-gray-400 uppercase font-bold mt-0.5">Salário: € {player.wage}</div>`;
const newMarketItem = `<span className="text-lg">{player.rating}</span>
                    </div>
                    <div>
                      <div className="font-black text-lg text-white">{player.name}</div>
                      <div className="text-[10px] text-gray-400 uppercase font-bold mt-0.5">Idade: {player.age || 20} | Salário: € {player.wage}</div>`;
code = code.replace(oldMarketItem, newMarketItem);

const oldSellItem = `<span className="text-[10px]">{player.position}</span>
                    <span className="text-sm">{player.rating}</span>
                  </div>
                  <div>
                    <div className="font-bold text-white">{player.name}</div>
                    <div className="text-[10px] text-gray-400">Salário: € {player.wage}</div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="text-red-400 font-bold">€ {Math.floor(player.value * 0.8).toLocaleString()}</div>
                  <button 
                    onClick={() => onSell(player.id, Math.floor(player.value * 0.8))}
                    disabled={squad.length <= 5}`;
const newSellItem = `<span className="text-[10px]">{player.position}</span>
                    <span className="text-sm">{player.rating}</span>
                  </div>
                  <div>
                    <div className="font-bold text-white">{player.name}</div>
                    <div className="text-[10px] text-gray-400">Idade: {player.age || 20} | Salário: € {player.wage}</div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="text-red-400 font-bold">€ {Math.floor(player.value * 0.8).toLocaleString()}</div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => onSell(player.id, Math.floor(player.value * 0.8))}
                      disabled={squad.length <= 5}`;
                      
const oldSellButtonEnd = `title={squad.length <= 5 ? "Precisa de pelo menos 5 jogadores" : ""}
                  >
                    Vender
                  </button>
                </div>`;
const newSellButtonEnd = `title={squad.length <= 5 ? "Precisa de pelo menos 5 jogadores" : ""}
                    >
                      Vender
                    </button>
                    {(player.age || 20) >= 40 && (
                      <button 
                        onClick={() => onSell(player.id, 0)}
                        disabled={squad.length <= 5}
                        className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-[10px] uppercase px-3 py-1 rounded shadow disabled:bg-gray-700 disabled:text-gray-500"
                        title={squad.length <= 5 ? "Precisa de pelo menos 5 jogadores" : "Aposentar jogador"}
                      >
                        Aposentar
                      </button>
                    )}
                  </div>
                </div>`;

code = code.replace(oldSellItem, newSellItem).replace(oldSellButtonEnd, newSellButtonEnd);

const oldRefreshMarket = `{activeTab === 'MARKET' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="overflow-y-auto flex-1 pr-2 space-y-2">`;
const newRefreshMarket = `{activeTab === 'MARKET' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <button 
            onClick={() => setGameState(prev => ({ ...prev, market: require('../data').generateMarket() }))}
            className="mb-4 bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold py-2 rounded border border-slate-600 uppercase transition-colors"
          >
            🔄 Atualizar Jogadores do Mercado
          </button>
          <div className="overflow-y-auto flex-1 pr-2 space-y-2">`;
code = code.replace(oldRefreshMarket, newRefreshMarket);

fs.writeFileSync('src/components/TransferView.tsx', code);
