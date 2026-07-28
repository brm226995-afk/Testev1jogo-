import { useState } from 'react';
import { GameState, FootballPlayer } from '../types';
import { Dumbbell, Shield, Zap, Target } from 'lucide-react';

export const TrainingView = ({ gameState, setGameState }: { gameState: GameState, setGameState: any }) => {
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);

  const handleTrain = (player: FootballPlayer, attribute: 'attack' | 'defense' | 'stamina') => {
    if (gameState.energy < 10 || player.trainedThisMatch) return;
    
    // Simplification: We don't have separate stats in FootballPlayer type by default, 
    // but we can increase their overall rating or simulate training.
    // Let's just increase the overall rating for now, and maybe add specific stats if we want.
    // Since FootballPlayer only has 'rating', let's just increase rating, 
    // but give different flavors to the buttons.
    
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
    <div className="p-4 bg-gray-900 h-full overflow-y-auto text-white pb-24">
      <h2 className="text-2xl font-black text-yellow-400 mb-6 uppercase border-b-2 border-yellow-500 pb-2">Centro de Treinamento</h2>
      
      <div className="flex flex-col md:flex-row gap-6">
        {/* Roster List */}
        <div className="w-full md:w-1/3 bg-slate-800 rounded-xl shadow-lg border border-slate-700 overflow-hidden flex flex-col max-h-[60vh]">
          <div className="bg-slate-700 p-3 font-bold text-sm uppercase text-gray-300">Selecione o Jogador</div>
          <div className="overflow-y-auto flex-1 p-2 space-y-1">
            {gameState.squad.map(player => (
              <button 
                key={player.id}
                onClick={() => setSelectedPlayerId(player.id)}
                className={`w-full text-left p-2 rounded flex justify-between items-center transition-colors ${selectedPlayerId === player.id || (!selectedPlayerId && player.id === gameState.squad[0].id) ? 'bg-green-600' : 'hover:bg-slate-700'}`}
              >
                <span className="font-bold text-sm truncate">{player.name}</span>
                <span className="text-xs bg-black/30 px-2 py-0.5 rounded">{player.position} {player.rating}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Training Area */}
        <div className="w-full md:w-2/3">
          {selectedPlayer && (
            <div className="bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-700">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-slate-900 rounded-full flex flex-col items-center justify-center font-bold text-white border-2 border-yellow-500 shadow-inner">
                  <span className="text-xs">{selectedPlayer.position}</span>
                  <span className="text-xl">{selectedPlayer.rating}</span>
                </div>
                <div>
                  <h3 className="text-2xl font-black text-white">{selectedPlayer.name}</h3>
                  <p className="text-sm text-gray-400 uppercase">Treinamento Intensivo</p>
                </div>
              </div>

              <div className="mb-4 text-xs font-bold text-gray-400 uppercase bg-slate-900 p-3 rounded inline-flex items-center gap-2">
                Energia do Treinador: <span className={gameState.energy >= 10 ? "text-green-400" : "text-red-400"}>{gameState.energy}%</span>
              {selectedPlayer.trainedThisMatch && <span className="text-yellow-400 ml-4">Já treinou nesta rodada!</span>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button 
                  onClick={() => handleTrain(selectedPlayer, 'attack')}
                  disabled={gameState.energy < 10 || selectedPlayer.trainedThisMatch}
                  className="bg-gradient-to-r from-red-900 to-red-800 hover:from-red-800 hover:to-red-700 p-4 rounded-xl shadow border border-red-500/30 flex flex-col items-center gap-2 transition-transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  <Target size={24} className="text-red-400 group-hover:scale-110 transition-transform" />
                  <span className="font-bold text-sm uppercase">Finalização</span>
                  <span className="text-[10px] text-gray-400">-10 Energia</span>
                </button>

                <button 
                  onClick={() => handleTrain(selectedPlayer, 'defense')}
                  disabled={gameState.energy < 10 || selectedPlayer.trainedThisMatch}
                  className="bg-gradient-to-r from-green-900 to-green-800 hover:from-green-800 hover:to-green-700 p-4 rounded-xl shadow border border-green-500/30 flex flex-col items-center gap-2 transition-transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  <Shield size={24} className="text-green-400 group-hover:scale-110 transition-transform" />
                  <span className="font-bold text-sm uppercase">Defesa</span>
                  <span className="text-[10px] text-gray-400">-10 Energia</span>
                </button>

                <button 
                  onClick={() => handleTrain(selectedPlayer, 'stamina')}
                  disabled={gameState.energy < 10 || selectedPlayer.trainedThisMatch}
                  className="bg-gradient-to-r from-green-900 to-green-800 hover:from-green-800 hover:to-green-700 p-4 rounded-xl shadow border border-green-500/30 flex flex-col items-center gap-2 transition-transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed group sm:col-span-2"
                >
                  <Zap size={24} className="text-green-400 group-hover:scale-110 transition-transform" />
                  <span className="font-bold text-sm uppercase">Físico (Resistência)</span>
                  <span className="text-[10px] text-gray-400">-10 Energia</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
