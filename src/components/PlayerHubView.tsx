import { useState } from 'react';
import { GameState } from '../types';
import { User, FileText, Dumbbell, Play, ArrowRightLeft } from 'lucide-react';
import { fictionalBrazilianTeams, fictionalBrazilianTeamsB } from '../data';

export const PlayerHubView = ({ 
  gameState, 
  setGameState,
  onPlayMatch
}: { 
  gameState: GameState, 
  setGameState: (value: GameState | ((prev: GameState) => GameState)) => void,
  onPlayMatch: () => void 
}) => {
  
  const allTeams = [...fictionalBrazilianTeams, ...fictionalBrazilianTeamsB].sort();

  const profile = gameState.playerProfile || {
    name: gameState.managerName,
    rating: 60,
    contractMonths: 12,
    currentTeam: gameState.teamName || 'Seu Time'
  };

  const handleTrain = () => {
    setGameState(prev => ({
      ...prev,
      playerProfile: {
        ...profile,
        rating: Math.min(99, profile.rating + 1)
      }
    }));
  };

  const handleRenew = () => {
    setGameState(prev => ({
      ...prev,
      playerProfile: {
        ...profile,
        contractMonths: profile.contractMonths + 12
      }
    }));
  };

  const handleTransfer = (teamName: string) => {
    setGameState(prev => ({
      ...prev,
      playerProfile: {
        ...profile,
        currentTeam: teamName,
        contractMonths: 12 // new contract length
      }
    }));
  };

  return (
    <div className="p-4 bg-gray-900 h-full overflow-y-auto text-white pb-24">
      <h2 className="text-2xl font-black text-yellow-400 mb-6 uppercase border-b-2 border-yellow-500 pb-2">Hub do Jogador</h2>
      
      {/* Player Stats */}
      <div className="bg-slate-800 p-4 rounded-xl shadow-lg mb-6 border border-slate-700 flex gap-4 items-center">
        <div className="w-20 h-20 bg-slate-700 rounded-full flex justify-center items-center shrink-0 border-4 border-yellow-500 shadow-inner">
          <User size={40} className="text-gray-400" />
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-black uppercase text-white truncate">{profile.name}</h3>
          <p className="text-sm text-gray-400 font-medium uppercase mb-1">{profile.currentTeam}</p>
          <div className="flex gap-2 items-center">
            <span className="text-xs text-gray-300">Geral:</span>
            <div className="bg-yellow-500 text-black font-black px-2 py-0.5 rounded shadow">{profile.rating}</div>
          </div>
        </div>
      </div>

      {/* Contract Info */}
      <div className="bg-slate-800 p-4 rounded-xl shadow-lg mb-6 border border-slate-700">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-bold uppercase flex items-center gap-2"><FileText size={18} className="text-green-400"/> Contrato Atual</h4>
          <span className={`font-black ${profile.contractMonths <= 3 ? 'text-red-400' : 'text-green-400'}`}>{profile.contractMonths} Meses Restantes</span>
        </div>
        
        <div className="flex gap-3 mt-4">
          <button 
            onClick={handleRenew}
            className="flex-1 bg-green-700 hover:bg-green-600 font-bold py-2 rounded shadow transition-colors flex items-center justify-center gap-2 text-xs uppercase"
          >
            Renovar (+12m)
          </button>
        </div>
      </div>

      {/* Transfer Market */}
      <div className="bg-slate-800 p-4 rounded-xl shadow-lg mb-6 border border-slate-700">
        <h4 className="font-bold uppercase flex items-center gap-2 mb-4"><ArrowRightLeft size={18} className="text-orange-400"/> Mercado (Assinar com outro clube)</h4>
        <div className="grid grid-cols-2 gap-2">
          {allTeams.filter(t => t !== profile.currentTeam).slice(0, 4).map(t => (
            <button
              key={t}
              onClick={() => handleTransfer(t)}
              className="bg-slate-700 hover:bg-slate-600 text-xs font-bold py-2 px-1 rounded truncate transition-colors text-white text-center shadow-sm"
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Training */}
      <div className="bg-slate-800 p-4 rounded-xl shadow-lg mb-6 border border-slate-700">
        <h4 className="font-bold uppercase flex items-center gap-2 mb-2"><Dumbbell size={18} className="text-purple-400"/> Treinamento Intensivo</h4>
        <p className="text-xs text-gray-400 mb-4">Melhore seus atributos gastando energia.</p>
        <button 
          onClick={handleTrain}
          className="w-full bg-purple-700 hover:bg-purple-600 font-bold py-3 rounded shadow transition-colors flex items-center justify-center gap-2 uppercase"
        >
          <Dumbbell size={16} />
          Treinar Jogador (+1 Geral)
        </button>
      </div>

      {/* Play Match Action */}
      <button 
        onClick={onPlayMatch}
        className="w-full bg-gradient-to-r from-red-700 to-orange-600 hover:from-red-600 hover:to-orange-500 p-4 rounded-xl shadow-[0_4px_15px_rgba(255,0,0,0.3)] flex items-center justify-center gap-2 font-black text-xl uppercase transition-transform hover:scale-[1.02]"
      >
        <Play size={24} />
        Ir Para o Jogo
      </button>

    </div>
  );
};
