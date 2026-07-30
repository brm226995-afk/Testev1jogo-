import { useState } from 'react';
import { GameState, FootballPlayer } from '../types';
import { Dumbbell, Shield, Zap, Target } from 'lucide-react';

export const TrainingView = ({ gameState, setGameState }: { gameState: GameState, setGameState: any }) => {
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);

  const handleTrain = (player: FootballPlayer, attribute: 'attack' | 'defense' | 'stamina') => {
    if (gameState.energy < 10 || player.trainedThisMatch) return;
    
    const updatedSquad = gameState.squad.map(p => {
      if (p.id === player.id) {
        return {
          ...p,
          rating: Math.min(99, p.rating + 1),
          trainedThisMatch: true
        };
      }
      return p;
    });

    setGameState({
      ...gameState,
      energy: gameState.energy - 10,
      squad: updatedSquad
    });
  };

  const selectedPlayer = gameState.squad.find(p => p.id === selectedPlayerId) || gameState.squad[0];

  return (
    <div className="p-4 sm:p-6 bg-slate-50 h-full overflow-y-auto text-slate-900 pb-28">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <span className="p-2.5 bg-rose-100 text-rose-800 rounded-2xl shadow-sm">
          <Dumbbell size={22} />
        </span>
        <div>
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Centro de Treinamento</h2>
          <p className="text-xs text-slate-500 font-medium">Melhore os atributos individuais dos seus atletas.</p>
        </div>
      </div>
      
      <div className="flex flex-col md:flex-row gap-6">
        {/* Roster List */}
        <div className="w-full md:w-1/3 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col max-h-[60vh]">
          <div className="bg-slate-100 p-3.5 font-black text-xs uppercase text-slate-600 border-b border-slate-200">
            Selecione o Jogador
          </div>
          <div className="overflow-y-auto flex-1 p-2 space-y-1">
            {gameState.squad.map(player => {
              const isSelected = selectedPlayerId === player.id || (!selectedPlayerId && player.id === gameState.squad[0].id);
              return (
                <button 
                  key={player.id}
                  onClick={() => setSelectedPlayerId(player.id)}
                  className={`w-full text-left p-3 rounded-2xl flex justify-between items-center transition-all ${
                    isSelected ? 'bg-emerald-600 text-white font-extrabold shadow-sm' : 'hover:bg-slate-100 text-slate-800 font-bold'
                  }`}
                >
                  <span className="text-xs truncate">{player.name}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-lg font-black ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {player.position} {player.rating}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Training Area */}
        <div className="w-full md:w-2/3">
          {selectedPlayer && (
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
              <div className="flex items-center gap-4 mb-6 pb-4 border-b border-slate-100">
                <div className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center font-black text-white shadow-md ${
                  selectedPlayer.position === 'GK' ? 'bg-amber-500' :
                  selectedPlayer.position === 'DEF' ? 'bg-blue-600' :
                  selectedPlayer.position === 'MID' ? 'bg-emerald-600' : 'bg-rose-600'
                }`}>
                  <span className="text-xs uppercase opacity-80">{selectedPlayer.position}</span>
                  <span className="text-2xl leading-none">{selectedPlayer.rating}</span>
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900">{selectedPlayer.name}</h3>
                  <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider mt-0.5">Treinamento de Evolução</p>
                </div>
              </div>

              <div className="mb-6 text-xs font-bold text-slate-600 bg-slate-50 border border-slate-200 p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-2">
                <span>Energia do Treinador: <strong className={gameState.energy >= 10 ? "text-emerald-600" : "text-rose-600"}>{gameState.energy}%</strong></span>
                {selectedPlayer.trainedThisMatch && <span className="text-amber-600 font-extrabold bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-xl">Já treinou nesta rodada!</span>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button 
                  onClick={() => handleTrain(selectedPlayer, 'attack')}
                  disabled={gameState.energy < 10 || selectedPlayer.trainedThisMatch}
                  className="bg-rose-50 hover:bg-rose-100 border border-rose-200 p-5 rounded-2xl shadow-sm flex flex-col items-center gap-2 transition-all hover:scale-[1.02] disabled:opacity-40 disabled:hover:scale-100 disabled:cursor-not-allowed group text-slate-900"
                >
                  <Target size={28} className="text-rose-600 group-hover:scale-110 transition-transform" />
                  <span className="font-extrabold text-xs uppercase">Finalização</span>
                  <span className="text-[10px] text-slate-500 font-bold">-10% Energia</span>
                </button>

                <button 
                  onClick={() => handleTrain(selectedPlayer, 'defense')}
                  disabled={gameState.energy < 10 || selectedPlayer.trainedThisMatch}
                  className="bg-blue-50 hover:bg-blue-100 border border-blue-200 p-5 rounded-2xl shadow-sm flex flex-col items-center gap-2 transition-all hover:scale-[1.02] disabled:opacity-40 disabled:hover:scale-100 disabled:cursor-not-allowed group text-slate-900"
                >
                  <Shield size={28} className="text-blue-600 group-hover:scale-110 transition-transform" />
                  <span className="font-extrabold text-xs uppercase">Defesa</span>
                  <span className="text-[10px] text-slate-500 font-bold">-10% Energia</span>
                </button>

                <button 
                  onClick={() => handleTrain(selectedPlayer, 'stamina')}
                  disabled={gameState.energy < 10 || selectedPlayer.trainedThisMatch}
                  className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 p-5 rounded-2xl shadow-sm flex flex-col items-center gap-2 transition-all hover:scale-[1.02] disabled:opacity-40 disabled:hover:scale-100 disabled:cursor-not-allowed group sm:col-span-2 text-slate-900"
                >
                  <Zap size={28} className="text-emerald-600 group-hover:scale-110 transition-transform" />
                  <span className="font-extrabold text-xs uppercase">Físico (Resistência)</span>
                  <span className="text-[10px] text-slate-500 font-bold">-10% Energia</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
