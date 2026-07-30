import { useState } from 'react';
import { FootballPlayer, GameState, Position } from '../types';
import { generatePlayer, generateMarket } from '../data';
import { Search, UserPlus, FileText, CheckCircle, XCircle, Sparkles, RefreshCw, ArrowUpRight, DollarSign, Shield, Award, Users, ArrowRightLeft } from 'lucide-react';

interface TransferViewProps {
  market: FootballPlayer[];
  squad: FootballPlayer[];
  balance: number;
  onBuy: (player: FootballPlayer) => void;
  onSell: (player: FootballPlayer) => void;
  gameState: GameState;
  setGameState: any;
  setMarket?: any;
  defaultTab?: 'MARKET' | 'SELL' | 'SCOUT' | 'BASE';
}

// Helper generator for 18, 19, and 20 year old youth academy players
const generateYouthAcademyPlayers = (count = 6): FootballPlayer[] => {
  const ages = [18, 19, 20];
  const positions: Position[] = ['GK', 'DEF', 'MID', 'ATK'];
  const players: FootballPlayer[] = [];

  for (let i = 0; i < count; i++) {
    const age = ages[i % ages.length];
    const pos = positions[Math.floor(Math.random() * positions.length)];
    const rating = Math.floor(Math.random() * 22) + 58; // 58 - 79 OVR
    const player = generatePlayer(rating, pos, age);
    players.push(player);
  }
  return players;
};

export const TransferView = ({ 
  market, 
  squad, 
  balance, 
  onBuy, 
  onSell, 
  gameState, 
  setGameState, 
  setMarket, 
  defaultTab = 'MARKET' 
}: TransferViewProps) => {
  const [activeTab, setActiveTab] = useState<'MARKET' | 'SELL' | 'SCOUT' | 'BASE'>(defaultTab);
  
  // Market filters
  const [positionFilter, setPositionFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Scouted players
  const [scoutedPlayers, setScoutedPlayers] = useState<FootballPlayer[]>([]);
  const [isScouting, setIsScouting] = useState(false);

  // Youth Academy prospects (18, 19, 20 years old)
  const [youthProspects, setYouthProspects] = useState<FootballPlayer[]>(() => generateYouthAcademyPlayers(6));

  // Negotiation Modal
  const [negotiatingPlayer, setNegotiatingPlayer] = useState<FootballPlayer | null>(null);
  const [proposedSalary, setProposedSalary] = useState(0);
  const [contractLength, setContractLength] = useState(1);
  const [negotiationStatus, setNegotiationStatus] = useState<'idle' | 'success' | 'rejected' | 'rival'>('idle');

  const openNegotiation = (player: FootballPlayer) => {
    setNegotiatingPlayer(player);
    setProposedSalary(player.wage);
    setContractLength(2);
    setNegotiationStatus('idle');
  };

  const submitOffer = () => {
    if (!negotiatingPlayer) return;
    
    if (proposedSalary < negotiatingPlayer.wage * 0.9) {
      setNegotiationStatus('rejected');
    } else {
      setNegotiationStatus('success');
      setTimeout(() => {
        const playerToSign = {
          ...negotiatingPlayer,
          wage: proposedSalary,
        };
        
        if (scoutedPlayers.find(p => p.id === negotiatingPlayer.id)) {
           handleSignScoutedPlayer(playerToSign);
        } else {
           onBuy(playerToSign);
        }
        setNegotiatingPlayer(null);
      }, 1200);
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

  // Promote youth player to main squad
  const handlePromoteYouth = (player: FootballPlayer) => {
    setGameState((prev: GameState) => ({
      ...prev,
      squad: [...prev.squad, player],
      messages: [
        ...prev.messages,
        {
          id: Math.random().toString(),
          sender: 'Categorias de Base',
          subject: 'Jovem Promovido ao Elenco Principal!',
          body: `O jogador ${player.name} (${player.position}, OVR ${player.rating}, ${player.age || 18} anos) foi promovido da base diretamente para o elenco principal!`,
          read: false,
          day: prev.day
        }
      ]
    }));

    // Remove from available youth prospects list
    setYouthProspects(prev => prev.filter(p => p.id !== player.id));
    alert(`🎉 ${player.name} (${player.age} anos, OVR ${player.rating}) foi promovido ao elenco principal com sucesso!`);
  };

  const handleRefreshYouthProspects = () => {
    setYouthProspects(generateYouthAcademyPlayers(6));
  };

  const filteredMarket = market.filter(p => {
    if (positionFilter !== 'ALL' && p.position !== positionFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return p.name.toLowerCase().includes(q) || p.position.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="p-4 sm:p-6 bg-slate-50 h-full flex flex-col text-slate-900 overflow-y-auto pb-28">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <ArrowRightLeft size={22} />
            </span>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
              Mercado & Transferências
            </h2>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Contrate reforços, venda atletas e gerencie olheiros e a base do clube.
          </p>
        </div>

        {/* Balance Card */}
        <div className="bg-white border-2 border-emerald-200 px-5 py-2.5 rounded-2xl shadow-sm flex items-center gap-3">
          <div className="w-9 h-9 bg-emerald-500 text-white rounded-xl flex items-center justify-center font-black">
            €
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Saldo Disponível</div>
            <div className="text-lg font-black text-emerald-600">
              € {balance.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1 scrollbar-none">
        <button 
          onClick={() => setActiveTab('MARKET')} 
          className={`px-4 py-2.5 rounded-xl font-extrabold text-xs uppercase transition-all whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'MARKET' 
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20' 
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          Mercado Principal
        </button>
        <button 
          onClick={() => setActiveTab('SELL')} 
          className={`px-4 py-2.5 rounded-xl font-extrabold text-xs uppercase transition-all whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'SELL' 
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20' 
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          Vender Jogadores
        </button>
        <button 
          onClick={() => setActiveTab('BASE')} 
          className={`px-4 py-2.5 rounded-xl font-extrabold text-xs uppercase transition-all whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'BASE' 
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20' 
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Sparkles size={16} /> Categorias de Base
        </button>
        <button 
          onClick={() => setActiveTab('SCOUT')} 
          className={`px-4 py-2.5 rounded-xl font-extrabold text-xs uppercase transition-all whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'SCOUT' 
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20' 
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Search size={16} /> Olheiro
        </button>
      </div>

      {/* TAB 1: TRANSFER MARKET */}
      {activeTab === 'MARKET' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {['ALL', 'GK', 'DEF', 'MID', 'ATK'].map(pos => (
                <button
                  key={pos}
                  onClick={() => setPositionFilter(pos)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase transition-all ${
                    positionFilter === pos ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {pos === 'ALL' ? 'Todos' : pos}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input 
                type="text" 
                placeholder="Buscar jogador..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
              />
              <button 
                onClick={() => setMarket ? setMarket(generateMarket()) : null}
                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-extrabold py-1.5 px-3 rounded-xl border border-emerald-200 uppercase transition-all flex items-center gap-1.5 whitespace-nowrap"
                title="Atualizar lista do mercado"
              >
                <RefreshCw size={14} /> Atualizar
              </button>
            </div>
          </div>

          {/* Player Cards */}
          <div className="space-y-3">
            {filteredMarket.length === 0 ? (
              <div className="text-center p-12 bg-white rounded-3xl border border-slate-200 text-slate-400 text-xs font-medium">
                Nenhum jogador encontrado com os filtros selecionados.
              </div>
            ) : (
              filteredMarket.map(player => (
                <div 
                  key={player.id} 
                  className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-black text-white shadow-sm ${
                      player.position === 'GK' ? 'bg-amber-500' :
                      player.position === 'DEF' ? 'bg-blue-600' :
                      player.position === 'MID' ? 'bg-emerald-600' : 'bg-rose-600'
                    }`}>
                      <span className="text-[10px] uppercase font-bold opacity-80">{player.position}</span>
                      <span className="text-base leading-tight">{player.rating}</span>
                    </div>

                    <div>
                      <div className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                        {player.name}
                        {player.age && <span className="text-[10px] text-slate-500 font-bold bg-slate-100 px-2 py-0.5 rounded-full">{player.age} anos</span>}
                      </div>
                      <div className="text-xs text-slate-500 font-medium mt-0.5">
                        Salário: <strong className="text-emerald-700 font-bold">€ {player.wage.toLocaleString()}/jogo</strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    <div className="text-left sm:text-right">
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Passe</div>
                      <div className="text-emerald-600 font-black text-base">€ {player.value.toLocaleString()}</div>
                    </div>

                    <button 
                      onClick={() => openNegotiation(player)}
                      disabled={balance < player.value}
                      className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold uppercase text-xs px-5 py-2.5 rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-1.5"
                    >
                      <UserPlus size={15} /> Contratar
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CATEGORIAS DE BASE */}
      {activeTab === 'BASE' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-4 rounded-3xl border border-slate-200 shadow-sm">
            <div>
              <h3 className="text-base font-black text-slate-900 uppercase">Jovens Promessas da Base</h3>
              <p className="text-xs text-slate-500 font-medium">Atletas de 18 a 20 anos prontos para serem promovidos.</p>
            </div>

            <button
              onClick={handleRefreshYouthProspects}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs uppercase px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2 active:scale-95"
            >
              <RefreshCw size={14} /> Novas Promessas
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {youthProspects.map((player) => (
              <div 
                key={player.id} 
                className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-3"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-black text-white shadow-sm ${
                      player.position === 'GK' ? 'bg-amber-500' :
                      player.position === 'DEF' ? 'bg-blue-600' :
                      player.position === 'MID' ? 'bg-emerald-600' : 'bg-rose-600'
                    }`}>
                      <span className="text-[10px] uppercase font-bold opacity-80">{player.position}</span>
                      <span className="text-base leading-tight">{player.rating}</span>
                    </div>

                    <div>
                      <h4 className="font-extrabold text-base text-slate-900">{player.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="bg-emerald-100 text-emerald-800 font-extrabold text-[11px] px-2.5 py-0.5 rounded-full">
                          {player.age || 18} anos
                        </span>
                        <span className="bg-slate-100 text-slate-600 font-bold text-[11px] px-2.5 py-0.5 rounded-full">
                          Base
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Salário</div>
                    <div className="text-emerald-600 font-extrabold text-xs">€ {player.wage.toLocaleString()}/jogo</div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-xs text-slate-500 font-medium">
                    OVR: <strong className="text-slate-900">{player.rating}</strong>
                  </div>

                  <button
                    onClick={() => handlePromoteYouth(player)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase px-4 py-2 rounded-xl shadow-md transition-all flex items-center gap-1.5 active:scale-95"
                  >
                    <ArrowUpRight size={16} /> Promover ao Elenco
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SELL PLAYERS */}
      {activeTab === 'SELL' && (
        <div className="space-y-4">
          <div className="bg-amber-50 p-3.5 rounded-2xl border border-amber-200 text-xs text-amber-800 font-medium flex items-center gap-2">
            <Shield size={16} className="text-amber-600 shrink-0" />
            Ao vender um jogador, o clube recebe 80% do valor de passe. O elenco deve manter no mínimo 5 atletas.
          </div>

          <div className="space-y-3">
            {squad.map(player => (
              <div 
                key={player.id} 
                className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
              >
                <div className="flex items-center gap-3.5">
                  <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-black text-white shadow-sm ${
                    player.position === 'GK' ? 'bg-amber-500' :
                    player.position === 'DEF' ? 'bg-blue-600' :
                    player.position === 'MID' ? 'bg-emerald-600' : 'bg-rose-600'
                  }`}>
                    <span className="text-[10px] uppercase font-bold opacity-80">{player.position}</span>
                    <span className="text-base leading-tight">{player.rating}</span>
                  </div>
                  <div>
                    <div className="font-extrabold text-base text-slate-900">{player.name}</div>
                    <div className="text-xs text-slate-500 font-medium mt-0.5">OVR: {player.rating} | Salário: € {player.wage.toLocaleString()}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  <div className="text-left sm:text-right">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Valor da Venda</div>
                    <div className="text-emerald-600 font-black text-base">+ € {Math.floor(player.value * 0.8).toLocaleString()}</div>
                  </div>

                  <button 
                    onClick={() => onSell(player)}
                    disabled={squad.length <= 5}
                    className="bg-rose-600 hover:bg-rose-500 text-white font-extrabold uppercase text-xs disabled:bg-slate-200 disabled:text-slate-400 px-5 py-2.5 rounded-xl shadow-md transition-all active:scale-95"
                  >
                    Vender
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SCOUT */}
      {activeTab === 'SCOUT' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button 
              onClick={() => handleHireScout(5000, 50)}
              disabled={gameState.balance < 5000 || isScouting}
              className="bg-white p-5 rounded-3xl border border-slate-200 hover:border-emerald-400 shadow-sm transition-all text-left"
            >
              <div className="font-extrabold text-slate-900 text-base">Olheiro Básico</div>
              <div className="text-xs text-slate-500 my-2">Busca atletas com OVR ~50 no mercado regional.</div>
              <div className="text-emerald-600 font-black text-sm">€ 5,000</div>
            </button>

            <button 
              onClick={() => handleHireScout(15000, 65)}
              disabled={gameState.balance < 15000 || isScouting}
              className="bg-white p-5 rounded-3xl border border-slate-200 hover:border-emerald-400 shadow-sm transition-all text-left"
            >
              <div className="font-extrabold text-emerald-700 text-base">Olheiro Experiente</div>
              <div className="text-xs text-slate-500 my-2">Busca titulares e destaques com OVR ~65.</div>
              <div className="text-emerald-600 font-black text-sm">€ 15,000</div>
            </button>

            <button 
              onClick={() => handleHireScout(50000, 80)}
              disabled={gameState.balance < 50000 || isScouting}
              className="bg-white p-5 rounded-3xl border border-slate-200 hover:border-emerald-400 shadow-sm transition-all text-left"
            >
              <div className="font-extrabold text-amber-600 text-base">Olheiro de Elite</div>
              <div className="text-xs text-slate-500 my-2">Busca craques internacionais com OVR ~80.</div>
              <div className="text-emerald-600 font-black text-sm">€ 50,000</div>
            </button>
          </div>

          {isScouting && (
            <div className="text-center p-8 bg-white rounded-3xl border border-emerald-300 shadow-sm animate-pulse">
              <Search size={36} className="text-emerald-600 mx-auto mb-2 animate-bounce" />
              <div className="text-base text-slate-900 font-extrabold mb-1">Olheiro em Missão...</div>
              <div className="text-xs text-slate-500">Procurando os melhores talentos para o seu time.</div>
            </div>
          )}

          {!isScouting && scoutedPlayers.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-black text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
                <Award size={16} /> Relatório do Olheiro
              </h3>
              {scoutedPlayers.map(player => (
                <div key={player.id} className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm flex justify-between items-center">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex flex-col items-center justify-center font-black text-white shadow-sm">
                      <span className="text-[10px] uppercase font-bold">{player.position}</span>
                      <span className="text-base leading-none">{player.rating}</span>
                    </div>
                    <div>
                      <div className="font-extrabold text-base text-slate-900">{player.name}</div>
                      <div className="text-xs text-slate-500">OVR: {player.rating} | Salário: € {player.wage.toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-emerald-600 font-black text-base">€ {player.value.toLocaleString()}</div>
                    <button 
                      onClick={() => openNegotiation(player)}
                      disabled={balance < player.value}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold uppercase text-xs px-4 py-2 rounded-xl shadow-md"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white border-2 border-emerald-300 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="bg-emerald-50 p-4 border-b border-emerald-100 flex justify-between items-center">
              <h3 className="font-black text-slate-900 flex items-center gap-2 text-sm uppercase tracking-wide">
                <FileText size={18} className="text-emerald-600" /> Proposta Contratual
              </h3>
              <button onClick={() => setNegotiatingPlayer(null)} className="text-slate-400 hover:text-slate-700">
                <XCircle size={22} />
              </button>
            </div>
            
            <div className="p-6">
              <div className="flex items-center gap-4 mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex flex-col items-center justify-center font-bold text-white shadow-sm">
                  <span className="text-[10px]">{negotiatingPlayer.position}</span>
                  <span className="text-base font-black">{negotiatingPlayer.rating}</span>
                </div>
                <div>
                  <div className="font-extrabold text-lg text-slate-900">{negotiatingPlayer.name}</div>
                  <div className="text-xs text-emerald-700 font-bold uppercase mt-0.5">Passe: € {negotiatingPlayer.value.toLocaleString()}</div>
                </div>
              </div>

              {negotiationStatus === 'idle' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Salário Proposto (€/jogo)</label>
                    <input 
                      type="number" 
                      value={proposedSalary}
                      onChange={(e) => setProposedSalary(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 font-bold focus:outline-none focus:border-emerald-500"
                    />
                    <div className="text-[10px] text-slate-400 mt-1">Pedida mínima do atleta: ~€ {negotiatingPlayer.wage.toLocaleString()}</div>
                  </div>

                  <button 
                    onClick={submitOffer}
                    className="w-full mt-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-wider p-3.5 rounded-xl shadow-md transition-transform active:scale-95 flex items-center justify-center gap-2 text-sm"
                  >
                    <UserPlus size={18} /> Enviar Proposta
                  </button>
                </div>
              )}

              {negotiationStatus === 'rejected' && (
                <div className="text-center py-6">
                  <XCircle size={48} className="text-rose-500 mx-auto mb-3" />
                  <h4 className="text-lg font-black text-slate-900 mb-1">Proposta Recusada!</h4>
                  <p className="text-slate-500 text-xs mb-6">O empresário achou o salário oferecido baixo demais para o jogador.</p>
                  <button 
                    onClick={() => setNegotiationStatus('idle')}
                    className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase px-6 py-2.5 rounded-xl"
                  >
                    Tentar Nova Oferta
                  </button>
                </div>
              )}

              {negotiationStatus === 'success' && (
                <div className="text-center py-6">
                  <CheckCircle size={48} className="text-emerald-600 mx-auto mb-3 animate-bounce" />
                  <h4 className="text-lg font-black text-slate-900 mb-1">Contrato Assinado!</h4>
                  <p className="text-slate-500 text-xs">O jogador {negotiatingPlayer.name} agora faz parte do seu elenco!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
