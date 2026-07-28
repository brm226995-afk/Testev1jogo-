import { useState } from 'react';
import { LeagueTeam, GameState } from '../types';
import { Edit2 } from 'lucide-react';

export const LeagueView = ({ gameState, setGameState }: { gameState: GameState, setGameState: any }) => {
  const [activeTier, setActiveTier] = useState<'A' | 'B'>('A');
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(gameState.teamName || 'Seu Time');

  const league = gameState.league.filter(t => t.tier === activeTier).sort((a, b) => b.points - a.points);

  const handleNameSave = () => {
    setIsEditing(false);
    if (!tempName) return;
    
    // Update name in league array and game state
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

  return (
    <div className="p-4 bg-gray-900 h-full overflow-y-auto text-white">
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
      
      <div className="bg-slate-800 rounded shadow overflow-hidden">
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
            <div key={index} className={`flex p-2 text-sm items-center border-b border-slate-700 ${index % 2 === 0 ? 'bg-slate-800' : 'bg-slate-800/50'} ${isUserTeam ? 'bg-yellow-900/40 font-bold' : ''}`}>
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
                  <button onClick={() => setIsEditing(true)}><Edit2 size={12} className="text-gray-400 hover:text-white" /></button>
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
    </div>
  );
};
