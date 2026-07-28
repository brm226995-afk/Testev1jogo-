import { GameState } from '../types';
import { Trophy, Medal, Star } from 'lucide-react';

export const TrophyView = ({ gameState }: { gameState: GameState }) => {
  return (
    <div className="p-6 bg-gradient-to-b from-gray-900 to-black h-full overflow-y-auto text-white">
      <div className="flex items-center gap-3 mb-8 border-b border-yellow-500/30 pb-4">
        <div className="p-3 bg-yellow-500/20 rounded-full border border-yellow-500/50">
          <Trophy size={32} className="text-yellow-400" />
        </div>
        <div>
          <h2 className="text-3xl text-yellow-400 font-black uppercase tracking-wider">Sala de Troféus</h2>
          <p className="text-sm text-yellow-200/70 font-medium uppercase tracking-widest">Suas Conquistas Históricas</p>
        </div>
      </div>
      
      {gameState.trophies.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-gray-500 bg-slate-900/50 rounded-2xl border border-slate-800 border-dashed">
          <Trophy size={64} className="mb-4 opacity-20" />
          <p className="text-lg font-bold">Nenhum troféu conquistado</p>
          <p className="text-xs mt-2 text-gray-600 max-w-[250px] text-center">Termine em 1º lugar com pelo menos 89 pontos para ganhar o seu primeiro título!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {gameState.trophies.map((trophy, index) => (
            <div key={index} className="relative overflow-hidden bg-gradient-to-br from-yellow-900/40 to-slate-900/80 border border-yellow-600/50 rounded-2xl p-6 flex items-center gap-6 shadow-[0_0_30px_rgba(234,179,8,0.15)] group hover:scale-[1.02] transition-transform">
              {/* Shine effect */}
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-yellow-400/5 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
              
              <div className="relative">
                <div className="absolute inset-0 bg-yellow-500 blur-xl opacity-20 rounded-full"></div>
                <Trophy size={56} className="text-yellow-400 drop-shadow-[0_0_10px_rgba(234,179,8,0.5)] relative z-10" />
              </div>
              
              <div className="flex-1">
                <div className="text-xs text-yellow-500 font-bold uppercase tracking-widest flex items-center gap-1 mb-1">
                  <Star size={12} fill="currentColor" /> Campeão
                </div>
                <div className="text-xl font-black text-white leading-tight drop-shadow-md">{trophy}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
