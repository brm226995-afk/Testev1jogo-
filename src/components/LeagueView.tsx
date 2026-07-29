import { useState, useMemo } from 'react';
import { LeagueTeam, GameState, FootballPlayer } from '../types';
import { Edit2, Search, XCircle, ArrowRightLeft, Camera } from 'lucide-react';
import { generateOpponent } from '../data';

export const LeagueView = ({ gameState, setGameState }: { gameState: GameState, setGameState: any }) => {
  const [activeTier, setActiveTier] = useState<'A' | 'B'>('A');
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(gameState.teamName || 'Seu Time');
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  
  // Memoize opponent squad generation so it doesn't shuffle on every render
  const opponentSquad = useMemo(() => {
     if (!selectedTeam) return [];
     // Generate a squad relative to the current tier and day
     const strength = activeTier === 'A' ? 70 + Math.random() * 15 : 55 + Math.random() * 15;
     return generateOpponent(strength);
  }, [selectedTeam, activeTier]);

  const league = gameState.league.filter(t => t.tier === activeTier).sort((a, b) => b.points - a.points);
  
  const handleNameSave = () => {
    setIsEditing(false);
    if (!tempName) return;
    const newLeague = gameState.league.map(t => {
      if (t.name === (gameState.teamName || 'Seu Time')) {
        return { ...t, name: tempName };
      }
      return t;
    });
    setGameState({
      ...gameState,
      teamName: tempName,
      league: newLeague
    });
  };

  const handleTradeWithDrone = (player: FootballPlayer) => {
     setGameState(prev => ({
        ...prev,
        squad: [...prev.squad, { ...player, trainedThisMatch: false }],
        messages: [...prev.messages, {
            id: Math.random().toString(),
            sender: 'Diretoria Executiva',
            subject: 'Negócio Fechado com Drone!',
            body: `Conseguimos trocar o ${player.name} oferecendo nossos serviços de gravação por drone. Foi um sucesso absoluto!`,
            read: false,
            day: prev.day
        }]
     }));
     setSelectedTeam(null);
  };

  return (
    <div className="p-4 bg-gray-900 h-full overflow-y-auto text-white pb-24">
      {selectedTeam ? (
        <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 p-4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-black text-yellow-400 uppercase">{selectedTeam}</h2>
            <button onClick={() => setSelectedTeam(null)} className="text-gray-400 hover:text-white bg-slate-700 p-2 rounded-full">
              <XCircle size={24} />
            </button>
          </div>
          <div className="bg-slate-700/50 p-4 rounded-lg mb-6 text-sm text-gray-300">
             <p>Informações e elenco da equipe adversária.</p>
             <p className="mt-2 text-xs italic text-yellow-400">Dica: Você pode tentar negociar jogadores oferecendo nossos serviços exclusivos de gravação com drone!</p>
          </div>
          <div className="space-y-3">
             {opponentSquad.map(p => (
                <div key={p.id} className="bg-slate-900 p-3 rounded-lg flex items-center justify-between border border-slate-700">
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-950 rounded-full flex flex-col items-center justify-center font-bold text-white border border-yellow-500/30 shadow-inner">
                         <span className="text-[10px]">{p.position}</span>
                         <span className="text-sm">{p.rating}</span>
                      </div>
                      <div>
                         <div className="font-bold text-white">{p.name}</div>
                         <div className="text-[10px] text-gray-400">Idade: {p.age || 20} | Valor: € {p.value.toLocaleString()}</div>
                      </div>
                   </div>
                   <button 
                      onClick={() => handleTradeWithDrone(p)}
                      className="bg-purple-600 hover:bg-purple-500 text-white p-2 rounded-lg text-xs font-bold uppercase shadow-lg flex items-center gap-2 transition-transform hover:scale-105"
                      title="Oferecer serviço de drone em troca do jogador"
                   >
                      <Camera size={14} /> <span>Usar Drone</span>
                   </button>
                </div>
             ))}
          </div>
        </div>
      ) : (
      <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl text-yellow-400 font-black uppercase">Campeonato</h2>
        <div className="flex bg-slate-800 rounded overflow-hidden">
          <button 
            className={`px-4 py-1 font-bold ${activeTier === 'A' ? 'bg-green-600 text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTier('A')}
          >
            Série A
          </button>
          <button 
            className={`px-4 py-1 font-bold ${activeTier === 'B' ? 'bg-green-600 text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTier('B')}
          >
            Série B
          </button>
        </div>
      </div>
      
      <div className="bg-slate-800 rounded shadow overflow-hidden mb-8">
        <div className="flex bg-slate-700 p-2 font-bold text-xs uppercase text-gray-300">
          <div className="w-8 text-center">#</div>
          <div className="flex-1">Equipe</div>
          <div className="w-10 text-center">PTS</div>
          <div className="w-10 text-center">J</div>
          <div className="w-10 text-center">V</div>
          <div className="w-10 text-center">E</div>
          <div className="w-10 text-center">D</div>
        </div>
        {league.map((team, index) => {
          const isUserTeam = team.name === (gameState.teamName || 'Seu Time');
          return (
            <div key={index} 
                 onClick={() => {
                    if (!isUserTeam) setSelectedTeam(team.name);
                 }}
                 className={`flex p-2 text-sm items-center border-b border-slate-700 ${index % 2 === 0 ? 'bg-slate-800' : 'bg-slate-800/50'} ${isUserTeam ? 'bg-yellow-900/40 font-bold' : 'cursor-pointer hover:bg-slate-600 transition-colors'}`}>
              <div className={`w-8 text-center font-bold ${activeTier === 'A' && index < 4 ? 'text-green-400' : activeTier === 'A' && index > 15 ? 'text-red-400' : activeTier === 'B' && index < 3 ? 'text-green-400' : 'text-gray-400'}`}>{index + 1}</div>
              <div className="flex-1 truncate flex items-center gap-2">
                {isUserTeam && isEditing ? (
                  <input 
                    type="text"
                    value={tempName || ''}
                    onChange={e => setTempName(e.target.value)}
                    onBlur={handleNameSave}
                    onKeyDown={e => e.key === 'Enter' && handleNameSave()}
                    className="text-black px-1 rounded w-32"
                    autoFocus
                  />
                ) : (
                  <span>{team.name}</span>
                )}
                {isUserTeam && !isEditing && (
                  <button onClick={(e) => { e.stopPropagation(); setIsEditing(true); }}><Edit2 size={12} className="text-gray-400 hover:text-white" /></button>
                )}
              </div>
              <div className="w-10 text-center font-bold text-yellow-400">{team.points}</div>
              <div className="w-10 text-center">{team.played}</div>
              <div className="w-10 text-center">{team.wins}</div>
              <div className="w-10 text-center">{team.draws}</div>
              <div className="w-10 text-center">{team.losses}</div>
            </div>
          );
        })}
      </div>
      </>
      )}
    </div>
  );
};