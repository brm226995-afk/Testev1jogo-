import { useState } from 'react';
import { FootballPlayer, GameState } from '../types';
import { generatePlayer, generateMarket } from '../data';
import { Search, UserPlus, FileText, CheckCircle, XCircle } from 'lucide-react';

interface TransferViewProps {
  market: FootballPlayer[];
  squad: FootballPlayer[];
  balance: number;
  onBuy: (player: FootballPlayer) => void;
  onSell: (player: FootballPlayer) => void;
  gameState: GameState;
  setGameState: any;
  defaultTab?: 'MARKET' | 'SELL' | 'SCOUT';
}

export const TransferView = ({ market, squad, balance, onBuy, onSell, gameState, setGameState, setMarket, defaultTab = 'MARKET' }: TransferViewProps & { setMarket?: any }) => {
  const [activeTab, setActiveTab] = useState<'MARKET' | 'SELL' | 'SCOUT' | 'BASE'>(defaultTab);
  
  const [scoutedPlayers, setScoutedPlayers] = useState<FootballPlayer[]>([]);
  const [isScouting, setIsScouting] = useState(false);
  const [negotiatingPlayer, setNegotiatingPlayer] = useState<FootballPlayer | null>(null);
  const [proposedSalary, setProposedSalary] = useState(0);
  const [contractLength, setContractLength] = useState(1);
  const [negotiationStatus, setNegotiationStatus] = useState<'idle' | 'success' | 'rejected'>('idle');

  const openNegotiation = (player: FootballPlayer) => {
    setNegotiatingPlayer(player);
    setProposedSalary(player.wage);
    setContractLength(2);
    setNegotiationStatus('idle');
  };

  const submitOffer = () => {
    if (!negotiatingPlayer) return;
    
    // Simple logic: if salary is below their asking wage, they reject it.
    if (proposedSalary < negotiatingPlayer.wage * 0.9) {
      setNegotiationStatus('rejected');
    } else {
      setNegotiationStatus('success');
      setTimeout(() => {
        // Apply changes
        const playerToSign = {
          ...negotiatingPlayer,
          wage: proposedSalary,
          // contractLength could be added here if type supports it
        };
        
        // Remove from scouted if it's there
        if (scoutedPlayers.find(p => p.id === negotiatingPlayer.id)) {
           handleSignScoutedPlayer(playerToSign);
        } else {
           onBuy(playerToSign);
        }
        setNegotiatingPlayer(null);
      }, 1500);
    }
  };

  const handleHireScout = (cost: number, quality: number) => {
    if (gameState.balance >= cost) {
      setGameState({ ...gameState, balance: gameState.balance - cost });
      setIsScouting(true);
      setTimeout(() => {
        const newPlayers = [
          generatePlayer(quality + Math.random() * 10 - 5),
          generatePlayer(quality + Math.random() * 10 - 5),
          generatePlayer(quality + Math.random() * 10 - 5)
        ];
        setScoutedPlayers(newPlayers);
        setIsScouting(false);
      }, 1500);
    }
  };

  const handleSignScoutedPlayer = (player: FootballPlayer) => {
    if (gameState.balance >= player.value) {
      setGameState({
        ...gameState,
        balance: gameState.balance - player.value,
        squad: [...gameState.squad, player]
      });
      setScoutedPlayers(scoutedPlayers.filter(p => p.id !== player.id));
    }
  };

  return (
    <div className="p-4 bg-gray-900 h-full flex flex-col overflow-hidden text-white">
      <div className="flex gap-2 mb-4 shrink-0 overflow-x-auto pb-2">
        <button 
          onClick={() => setActiveTab('MARKET')} 
          className={`px-4 py-2 rounded-lg font-bold text-xs uppercase shadow transition-colors whitespace-nowrap ${activeTab === 'MARKET' ? 'bg-green-600 text-white' : 'bg-slate-800 text-gray-400 hover:bg-slate-700'}`}
        >
          Mercado
        </button>
        <button 
          onClick={() => setActiveTab('SELL')} 
          className={`px-4 py-2 rounded-lg font-bold text-xs uppercase shadow transition-colors whitespace-nowrap ${activeTab === 'SELL' ? 'bg-red-600 text-white' : 'bg-slate-800 text-gray-400 hover:bg-slate-700'}`}
        >
          Vender
        </button>
        <button 
          onClick={() => setActiveTab('BASE')} 
          className={`px-4 py-2 rounded-lg font-bold text-xs uppercase shadow transition-colors whitespace-nowrap ${activeTab === 'BASE' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-gray-400 hover:bg-slate-700'}`}
        >
          Categorias de Base
        </button>
        {gameState.staff.scout && (
          <button 
            onClick={() => setActiveTab('SCOUT')} 
            className={`px-4 py-2 rounded-lg font-bold text-xs uppercase shadow transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'SCOUT' ? 'bg-yellow-600 text-white' : 'bg-slate-800 text-gray-400 hover:bg-slate-700'}`}
          >
            <Search size={14} /> Olheiro
          </button>
        )}
      </div>

      <div className="mb-4 text-xs font-bold text-gray-400 uppercase bg-slate-800 p-2 rounded self-start shrink-0">
        Fundos: <span className="text-green-400">€ {balance.toLocaleString()}</span>
      </div>
      
      {activeTab === 'MARKET' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <button 
            onClick={() => setMarket ? setMarket(generateMarket()) : null}
            className="mb-4 bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold py-2 rounded border border-slate-600 uppercase transition-colors"
          >
            🔄 Atualizar Jogadores do Mercado
          </button>
          <div className="overflow-y-auto flex-1 pr-2 space-y-2">
            {market.map(player => (
              <div key={player.id} className="bg-slate-800 p-3 rounded-lg shadow flex justify-between items-center text-sm border-l-4 border-green-500 hover:bg-slate-700 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-900 rounded-full flex flex-col items-center justify-center font-bold text-green-400 border border-green-500/30">
                    <span className="text-[10px]">{player.position}</span>
                    <span className="text-sm">{player.rating}</span>
                  </div>
                  <div>
                    <div className="font-bold text-base">{player.name}</div>
                    <div className="text-[10px] text-gray-400 uppercase font-bold mt-1">Salário: € {player.wage}</div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="text-green-400 font-black text-sm">€ {player.value.toLocaleString()}</div>
                  <button 
                    onClick={() => openNegotiation(player)}
                    disabled={balance < player.value}
                    className="bg-green-600 hover:bg-green-500 text-white font-bold uppercase text-[10px] disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed px-4 py-1.5 rounded shadow"
                  >
                    Contratar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

            {activeTab === 'BASE' && (
        <div className="flex-1 flex flex-col overflow-hidden p-4 bg-slate-800 rounded-xl border border-cyan-500/30">
          <h3 className="text-xl font-black text-cyan-400 mb-2 uppercase tracking-wider">Seleções de Base</h3>
          <p className="text-gray-400 text-sm mb-6">Promova jovens talentos das categorias de base. Investir na base revela jogadores de 16-18 anos com potencial.</p>
          
          <div className="flex flex-col gap-4">
            <button 
              onClick={() => {
                if (balance >= 50000) {
                  const newYouth = generatePlayer(Math.random() * 20 + 45, undefined, 16);
                  setGameState(prev => ({
                    ...prev,
                    balance: prev.balance - 50000,
                    squad: [...prev.squad, newYouth],
                    messages: [...prev.messages, {
                      id: Math.random().toString(),
                      sender: 'Base',
                      subject: 'Jovem Promovido!',
                      body: `O jogador ${newYouth.name} (OVR ${newYouth.rating}, Idade ${newYouth.age}) foi promovido ao time principal.`,
                      read: false,
                      day: prev.day
                    }]
                  }));
                }
              }}
              disabled={balance < 50000}
              className="bg-slate-700 hover:bg-slate-600 disabled:bg-gray-800 disabled:text-gray-600 p-4 rounded-xl flex justify-between items-center border border-cyan-500/20"
            >
              <div className="text-left">
                <div className="font-bold text-white uppercase text-sm">Peneira Padrão</div>
                <div className="text-xs text-gray-400 mt-1">Gera jogador (OVR 45-65)</div>
              </div>
              <div className="text-cyan-400 font-black text-lg">€ 50,000</div>
            </button>

            <button 
              onClick={() => {
                if (balance >= 250000) {
                  const newYouth = generatePlayer(Math.random() * 15 + 60, undefined, 16);
                  setGameState(prev => ({
                    ...prev,
                    balance: prev.balance - 250000,
                    squad: [...prev.squad, newYouth],
                    messages: [...prev.messages, {
                      id: Math.random().toString(),
                      sender: 'Base',
                      subject: 'Joia da Base Promovida!',
                      body: `O jogador ${newYouth.name} (OVR ${newYouth.rating}, Idade ${newYouth.age}) subiu aos profissionais com status de craque.`,
                      read: false,
                      day: prev.day
                    }]
                  }));
                }
              }}
              disabled={balance < 250000}
              className="bg-slate-700 hover:bg-slate-600 disabled:bg-gray-800 disabled:text-gray-600 p-4 rounded-xl flex justify-between items-center border border-yellow-500/20"
            >
              <div className="text-left">
                <div className="font-bold text-yellow-400 uppercase text-sm">Investimento Pesado na Base</div>
                <div className="text-xs text-gray-400 mt-1">Gera promessa (OVR 60-75)</div>
              </div>
              <div className="text-yellow-400 font-black text-lg">€ 250,000</div>
            </button>
          </div>
        </div>
      )}
      
      {activeTab === 'SELL' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="mb-2 text-[10px] text-gray-400">Mínimo de 5 jogadores necessários</div>
          <div className="overflow-y-auto flex-1 pr-2 space-y-2">
            {squad.map(player => (
              <div key={player.id} className="bg-slate-800 p-3 rounded-lg shadow flex justify-between items-center text-sm border-l-4 border-red-500 hover:bg-slate-700 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-900 rounded-full flex flex-col items-center justify-center font-bold text-white border border-red-500/30">
                    <span className="text-[10px]">{player.position}</span>
                    <span className="text-sm">{player.rating}</span>
                  </div>
                  <div>
                    <div className="font-bold text-base">{player.name}</div>
                    <div className="text-[10px] text-gray-400 uppercase font-bold mt-1">OVR: {player.rating}</div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="text-green-400 font-black text-sm">+ € {Math.floor(player.value * 0.8).toLocaleString()}</div>
                  <button 
                    onClick={() => onSell(player)}
                    disabled={squad.length <= 5}
                    title={squad.length <= 5 ? "Precisa de pelo menos 5 jogadores" : ""}
                    className="bg-red-600 hover:bg-red-500 text-white font-bold uppercase text-[10px] disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed px-4 py-1.5 rounded shadow"
                  >
                    Vender
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'SCOUT' && (
        <div className="flex-1 flex flex-col overflow-hidden h-full pb-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 shrink-0 overflow-y-auto">
            <button 
              onClick={() => handleHireScout(5000, 50)}
              disabled={gameState.balance < 5000 || isScouting}
              className="bg-slate-800 p-4 rounded-xl border-2 border-gray-600 hover:border-gray-400 transition-colors disabled:opacity-50 text-left"
            >
              <div className="font-bold text-gray-300">Olheiro Básico</div>
              <div className="text-[10px] text-gray-500 mb-2">Busca jogadores medianos (OVR ~50)</div>
              <div className="text-yellow-400 font-black text-sm">€ 5,000</div>
            </button>
            <button 
              onClick={() => handleHireScout(15000, 65)}
              disabled={gameState.balance < 15000 || isScouting}
              className="bg-slate-800 p-4 rounded-xl border-2 border-green-600 hover:border-green-400 transition-colors disabled:opacity-50 text-left"
            >
              <div className="font-bold text-green-400">Olheiro Experiente</div>
              <div className="text-[10px] text-gray-500 mb-2">Busca bons jogadores (OVR ~65)</div>
              <div className="text-yellow-400 font-black text-sm">€ 15,000</div>
            </button>
            <button 
              onClick={() => handleHireScout(50000, 80)}
              disabled={gameState.balance < 50000 || isScouting}
              className="bg-slate-800 p-4 rounded-xl border-2 border-yellow-600 hover:border-yellow-400 transition-colors disabled:opacity-50 text-left"
            >
              <div className="font-bold text-yellow-400">Olheiro de Elite</div>
              <div className="text-[10px] text-gray-500 mb-2">Busca estrelas (OVR ~80)</div>
              <div className="text-yellow-400 font-black text-sm">€ 50,000</div>
            </button>
          </div>

          {isScouting && (
            <div className="text-center p-8 bg-slate-800/50 rounded-xl border border-yellow-500/30 animate-pulse mt-4">
              <Search size={32} className="text-yellow-400 mx-auto mb-2 animate-bounce" />
              <div className="text-lg text-yellow-400 font-bold mb-1">Olheiro trabalhando...</div>
              <div className="text-xs text-gray-400">Analisando o mercado global.</div>
            </div>
          )}

          {!isScouting && scoutedPlayers.length > 0 && (
            <div className="overflow-y-auto flex-1 pr-2 space-y-2 mt-2">
              <h3 className="text-sm font-bold mb-2 text-green-400 uppercase tracking-wider">Talentos Encontrados</h3>
              {scoutedPlayers.map(player => (
                <div key={player.id} className="bg-gradient-to-r from-slate-800 to-slate-900 p-4 rounded-xl shadow-lg flex justify-between items-center border border-green-500/50">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-950 rounded-full flex flex-col items-center justify-center font-bold text-green-400 border border-green-500 shadow-inner">
                      <span className="text-[10px]">{player.position}</span>
                      <span className="text-lg">{player.rating}</span>
                    </div>
                    <div>
                      <div className="font-black text-lg text-white">{player.name}</div>
                      <div className="text-[10px] text-gray-400 uppercase font-bold mt-0.5">Idade: {player.age || 20} | Salário: € {player.wage}</div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="text-green-400 font-black text-lg shadow-sm">€ {player.value.toLocaleString()}</div>
                    <button 
                      onClick={() => openNegotiation(player)}
                      disabled={balance < player.value}
                      className="bg-green-600 hover:bg-green-500 text-white font-black uppercase text-[10px] disabled:bg-gray-700 disabled:text-gray-500 px-6 py-2 rounded-lg shadow-lg transition-transform hover:scale-105"
                    >
                      Contratar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Negotiation Modal */}
      {negotiatingPlayer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="bg-slate-900 border border-green-500/50 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="bg-gradient-to-r from-green-900 to-slate-900 p-4 border-b border-green-500/30 flex justify-between items-center">
              <h3 className="font-black text-white flex items-center gap-2">
                <FileText size={18} className="text-green-400" /> Conversar com Empresário
              </h3>
              <button onClick={() => setNegotiatingPlayer(null)} className="text-gray-400 hover:text-white">
                <XCircle size={20} />
              </button>
            </div>
            
            <div className="p-6">
              <div className="flex items-center gap-4 mb-6 bg-slate-800 p-4 rounded-xl">
                <div className="w-12 h-12 bg-slate-950 rounded-full flex flex-col items-center justify-center font-bold text-green-400 border border-green-500/30">
                  <span className="text-[10px]">{negotiatingPlayer.position}</span>
                  <span className="text-lg">{negotiatingPlayer.rating}</span>
                </div>
                <div>
                  <div className="font-black text-xl text-white">{negotiatingPlayer.name}</div>
                  <div className="text-xs text-green-400 font-bold uppercase mt-1">Passe: € {negotiatingPlayer.value.toLocaleString()}</div>
                </div>
              </div>

              {negotiationStatus === 'idle' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Salário Proposto (€)</label>
                    <input 
                      type="number" 
                      value={proposedSalary}
                      onChange={(e) => setProposedSalary(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white font-bold"
                    />
                    <div className="text-[10px] text-gray-500 mt-1">Salário esperado: ~€ {negotiatingPlayer.wage.toLocaleString()}</div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Tempo de Contrato (Anos)</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map(year => (
                        <button
                          key={year}
                          onClick={() => setContractLength(year)}
                          className={`flex-1 py-2 rounded-lg font-bold transition-colors ${contractLength === year ? 'bg-green-600 text-white' : 'bg-slate-800 text-gray-400 hover:bg-slate-700'}`}
                        >
                          {year}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <button 
                    onClick={submitOffer}
                    className="w-full mt-4 bg-green-600 hover:bg-green-500 text-white font-black uppercase tracking-wider p-4 rounded-xl shadow-lg transition-transform hover:-translate-y-1 flex items-center justify-center gap-2"
                  >
                    <UserPlus size={18} />
                    Enviar Proposta
                  </button>
                </div>
              )}

              {negotiationStatus === 'rival' && (
                <div className="text-center py-6">
                  <div className="animate-pulse flex justify-center mb-4"><span className="text-5xl">⚠️</span></div>
                  <h4 className="text-xl font-black text-white mb-2">Concorrência!</h4>
                  <p className="text-gray-400 text-sm mb-6">Um clube rival ofereceu um contrato melhor. Você precisa aumentar o salário proposto!</p>
                  <button 
                    onClick={() => { setProposedSalary(proposedSalary * 1.2); setNegotiationStatus('idle'); }}
                    className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-6 py-2 rounded-lg"
                  >
                    Aumentar Proposta (+20%)
                  </button>
                </div>
              )}
              {negotiationStatus === 'rejected' && (
                <div className="text-center py-6">
                  <XCircle size={48} className="text-red-500 mx-auto mb-4" />
                  <h4 className="text-xl font-black text-white mb-2">Proposta Recusada!</h4>
                  <p className="text-gray-400 text-sm mb-6">O empresário achou a oferta salarial muito baixa.</p>
                  <button 
                    onClick={() => setNegotiationStatus('idle')}
                    className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-6 py-2 rounded-lg"
                  >
                    Fazer Nova Oferta
                  </button>
                </div>
              )}

              {negotiationStatus === 'success' && (
                <div className="text-center py-6">
                  <CheckCircle size={48} className="text-green-500 mx-auto mb-4 animate-bounce" />
                  <h4 className="text-xl font-black text-white mb-2">Contrato Assinado!</h4>
                  <p className="text-gray-400 text-sm">Bem-vindo ao clube, {negotiatingPlayer.name}.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
