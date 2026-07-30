import { useState, useMemo } from 'react';
import { GameState, FootballPlayer } from '../types';
import { Edit2, XCircle, Camera, Trophy, Shield, Award } from 'lucide-react';
import { generateOpponent } from '../data';

export const LeagueView = ({ gameState, setGameState }: { gameState: GameState, setGameState: any }) => {
  const [activeTier, setActiveTier] = useState<'A' | 'B'>('A');
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(gameState.teamName || 'Seu Time');
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  
  // Memoize opponent squad generation so it doesn't shuffle on every render
  const opponentSquad = useMemo(() => {
     if (!selectedTeam) return [];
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
     setGameState((prev: GameState) => ({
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
    <div className="p-4 sm:p-6 bg-slate-50 h-full overflow-y-auto text-slate-900 pb-28">
      {selectedTeam ? (
        <div className="bg-white rounded-3xl shadow-md border border-slate-200 p-6">
          <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Elenco Adversário</div>
              <h2 className="text-2xl font-black text-slate-900 uppercase">{selectedTeam}</h2>
            </div>
            <button 
              onClick={() => setSelectedTeam(null)} 
              className="text-slate-400 hover:text-slate-700 bg-slate-100 p-2 rounded-full transition-colors"
            >
              <XCircle size={24} />
            </button>
          </div>

          <div className="bg-emerald-50/80 p-4 rounded-2xl border border-emerald-200 mb-6 text-xs text-slate-700 font-medium">
             <p className="font-bold text-emerald-800 text-sm mb-1 flex items-center gap-2">
               <Camera size={16} className="text-emerald-600" /> Troca de Atleta por Serviço
             </p>
             <p>Você pode tentar contratar um atleta adversário oferecendo serviços de gravação aérea por drone do seu clube!</p>
          </div>

          <div className="space-y-3">
             {opponentSquad.map(p => (
                <div key={p.id} className="bg-slate-50 p-3.5 rounded-2xl flex items-center justify-between border border-slate-200 hover:border-emerald-300 transition-all">
                   <div className="flex items-center gap-4">
                      <div className={`w-11 h-11 rounded-2xl flex flex-col items-center justify-center font-black text-white shadow-sm ${
                        p.position === 'GK' ? 'bg-amber-500' :
                        p.position === 'DEF' ? 'bg-blue-600' :
                        p.position === 'MID' ? 'bg-emerald-600' : 'bg-rose-600'
                      }`}>
                         <span className="text-[9px] uppercase opacity-80 font-bold">{p.position}</span>
                         <span className="text-sm leading-none">{p.rating}</span>
                      </div>
                      <div>
                         <div className="font-extrabold text-slate-900 text-sm">{p.name}</div>
                         <div className="text-xs text-slate-500 font-medium mt-0.5">Idade: {p.age || 20} | Valor: € {p.value.toLocaleString()}</div>
                      </div>
                   </div>
                   <button 
                      onClick={() => handleTradeWithDrone(p)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold uppercase shadow-md flex items-center gap-1.5 transition-all active:scale-95"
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
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
                <Trophy size={22} />
              </span>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Campeonato Nacional</h2>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-1">Classificação oficial das Séries A e B do futebol nacional.</p>
          </div>

          <div className="bg-white p-1.5 border border-slate-200 rounded-2xl shadow-sm flex items-center gap-1">
            <button 
              className={`px-4 py-2 font-black text-xs uppercase rounded-xl transition-all ${
                activeTier === 'A' ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20' : 'text-slate-600 hover:bg-slate-100'
              }`}
              onClick={() => setActiveTier('A')}
            >
              Série A
            </button>
            <button 
              className={`px-4 py-2 font-black text-xs uppercase rounded-xl transition-all ${
                activeTier === 'B' ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20' : 'text-slate-600 hover:bg-slate-100'
              }`}
              onClick={() => setActiveTier('B')}
            >
              Série B
            </button>
          </div>
        </div>

        {/* League Table Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mb-8">
          <div className="flex bg-slate-100 p-3 font-black text-xs uppercase text-slate-500 border-b border-slate-200">
            <div className="w-8 text-center">#</div>
            <div className="flex-1">EQUIPE</div>
            <div className="w-12 text-center text-emerald-700">PTS</div>
            <div className="w-10 text-center">J</div>
            <div className="w-10 text-center">V</div>
            <div className="w-10 text-center">E</div>
            <div className="w-10 text-center">D</div>
          </div>

          <div className="divide-y divide-slate-100">
            {league.map((team, index) => {
              const isUserTeam = team.name === (gameState.teamName || 'Seu Time');
              return (
                <div 
                  key={index} 
                  onClick={() => {
                     if (!isUserTeam) setSelectedTeam(team.name);
                  }}
                  className={`flex p-3.5 text-sm items-center transition-colors ${
                    isUserTeam 
                      ? 'bg-emerald-50/90 font-black border-l-4 border-l-emerald-600 text-slate-900' 
                      : 'hover:bg-emerald-50/40 cursor-pointer text-slate-800'
                  }`}
                >
                  <div className={`w-8 text-center font-black ${
                    activeTier === 'A' && index < 4 ? 'text-emerald-600' : 
                    activeTier === 'A' && index > 15 ? 'text-rose-600' : 
                    activeTier === 'B' && index < 3 ? 'text-emerald-600' : 'text-slate-400'
                  }`}>
                    {index + 1}
                  </div>

                  <div className="flex-1 truncate flex items-center gap-2 font-bold">
                    {isUserTeam && isEditing ? (
                      <input 
                        type="text"
                        value={tempName || ''}
                        onChange={e => setTempName(e.target.value)}
                        onBlur={handleNameSave}
                        onKeyDown={e => e.key === 'Enter' && handleNameSave()}
                        className="text-slate-900 bg-white border border-slate-300 px-2 py-0.5 rounded-lg w-36 text-xs focus:outline-none focus:border-emerald-500"
                        autoFocus
                      />
                    ) : (
                      <span>{team.name}</span>
                    )}
                    {isUserTeam && !isEditing && (
                      <button onClick={(e) => { e.stopPropagation(); setIsEditing(true); }}>
                        <Edit2 size={13} className="text-slate-400 hover:text-emerald-600 transition-colors" />
                      </button>
                    )}
                  </div>

                  <div className="w-12 text-center font-black text-emerald-600 text-base">{team.points}</div>
                  <div className="w-10 text-center font-bold text-slate-600">{team.played}</div>
                  <div className="w-10 text-center font-bold text-slate-600">{team.wins}</div>
                  <div className="w-10 text-center font-bold text-slate-600">{team.draws}</div>
                  <div className="w-10 text-center font-bold text-slate-600">{team.losses}</div>
                </div>
              );
            })}
          </div>
        </div>
      </>
      )}
    </div>
  );
};
