import React from 'react';
import { GameState, MatchResult } from '../types';
import { PitchVisualization } from './PitchVisualization';
import { Trophy, Activity, Calendar, Shield, Award, Sparkles, AlertCircle } from 'lucide-react';

interface MatchHighlightsViewProps {
  gameState: GameState;
  matchHistory: MatchResult[];
}

export const MatchHighlightsView: React.FC<MatchHighlightsViewProps> = ({
  gameState,
  matchHistory
}) => {
  if (!matchHistory || matchHistory.length === 0) {
    return (
      <div className="p-6 bg-slate-50 h-full flex flex-col items-center justify-center text-slate-900 pb-28">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl max-w-md text-center">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Activity size={32} />
          </div>
          <h3 className="text-xl font-black uppercase text-slate-900 mb-2">Sem Partidas Registradas</h3>
          <p className="text-xs text-slate-500 font-medium mb-6">
            Jogue a primeira partida da temporada para visualizar o resumo detalhado e o mapa 2D no gramado!
          </p>
        </div>
      </div>
    );
  }

  const lastMatch = matchHistory[matchHistory.length - 1];
  const isWin = lastMatch.homeScore > lastMatch.awayScore;
  const isDraw = lastMatch.homeScore === lastMatch.awayScore;

  return (
    <div className="p-4 sm:p-6 bg-slate-50 h-full overflow-y-auto text-slate-900 pb-28">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <Activity size={22} />
            </span>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
              Resumo & Destaques da Partida
            </h2>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Análise tática, estatísticas do confronto e mapa 2D de lances com D3.js.
          </p>
        </div>

        <div className="bg-white border border-slate-200 px-4 py-2 rounded-2xl shadow-sm flex items-center gap-2">
          <Calendar size={16} className="text-emerald-600" />
          <span className="text-xs font-bold text-slate-700">Rodada Recente • Dia {gameState.day - 1}</span>
        </div>
      </div>

      {/* Main Scoreboard Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white p-6 rounded-3xl shadow-xl border border-emerald-500/30 mb-6 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10">
          {/* Home Team */}
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="w-16 h-16 bg-emerald-500 text-slate-950 font-black text-2xl rounded-2xl flex items-center justify-center shadow-lg border-2 border-emerald-300">
              {(gameState.teamName || 'ST')[0]}
            </div>
            <div>
              <div className="text-xl font-black tracking-tight">{gameState.teamName || 'Seu Time'}</div>
              <div className="text-xs text-emerald-300 font-bold uppercase mt-0.5">Mandante</div>
            </div>
          </div>

          {/* Score */}
          <div className="flex flex-col items-center">
            <div className="bg-slate-950/80 px-6 py-2 rounded-2xl border border-emerald-500/50 shadow-inner flex items-center gap-4">
              <span className="text-4xl font-black text-emerald-400">{lastMatch.homeScore}</span>
              <span className="text-slate-500 font-bold text-lg">x</span>
              <span className="text-4xl font-black text-amber-400">{lastMatch.awayScore}</span>
            </div>

            <div className="mt-2 text-xs font-extrabold uppercase tracking-wider">
              {isWin ? (
                <span className="text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-500/40">
                  🎉 Grande Vitória!
                </span>
              ) : isDraw ? (
                <span className="text-amber-300 bg-amber-950/80 px-3 py-1 rounded-full border border-amber-500/40">
                  🤝 Empate em Campo
                </span>
              ) : (
                <span className="text-rose-400 bg-rose-950/80 px-3 py-1 rounded-full border border-rose-500/40">
                  ⚠️ Derrota no Confronto
                </span>
              )}
            </div>
          </div>

          {/* Away Team */}
          <div className="flex items-center gap-4 text-center sm:text-right flex-row-reverse sm:flex-row">
            <div>
              <div className="text-xl font-black tracking-tight">{lastMatch.opponentName}</div>
              <div className="text-xs text-amber-300 font-bold uppercase mt-0.5">Visitante</div>
            </div>
            <div className="w-16 h-16 bg-amber-500 text-slate-950 font-black text-2xl rounded-2xl flex items-center justify-center shadow-lg border-2 border-amber-300">
              {(lastMatch.opponentName || 'AD')[0]}
            </div>
          </div>
        </div>
      </div>

      {/* D3 2D Pitch Visualization Component */}
      <PitchVisualization 
        matchResult={lastMatch}
        homeTeamName={gameState.teamName || 'Seu Time'}
        awayTeamName={lastMatch.opponentName}
      />

      {/* Timeline of Key Events */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm mt-6">
        <h3 className="text-base font-black text-slate-900 uppercase tracking-tight mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
          <Sparkles size={18} className="text-emerald-600" /> Linha do Tempo dos Momentos Chave
        </h3>

        {lastMatch.events && lastMatch.events.length > 0 ? (
          <div className="space-y-3">
            {lastMatch.events.map((evt: any, i: number) => (
              <div 
                key={i} 
                className="flex items-center gap-4 bg-slate-50 hover:bg-emerald-50/50 p-3.5 rounded-2xl border border-slate-200 transition-all"
              >
                <div className="w-12 h-10 bg-slate-900 text-white rounded-xl font-black text-xs flex items-center justify-center shrink-0 shadow-sm">
                  {evt.time}'
                </div>

                <div className="flex-1">
                  <div className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                    {evt.type === 'GOAL' && <span className="text-amber-500 font-black">⚽ Gol Declarado</span>}
                    {evt.type === 'YELLOW_CARD' && <span className="text-amber-600 font-black">🟨 Cartão Amarelo</span>}
                    {evt.type === 'RED_CARD' && <span className="text-rose-600 font-black">🟥 Cartão Vermelho</span>}
                    {evt.type === 'INJURY' && <span className="text-cyan-600 font-black">🏥 Atendimento Médico</span>}
                    <span className="text-slate-400">•</span>
                    <span>{evt.player}</span>
                  </div>
                  <div className="text-xs text-slate-500 font-medium mt-0.5">
                    {evt.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-slate-500 text-xs font-medium bg-slate-50 p-4 rounded-2xl text-center border border-slate-200">
            Jogo movimentado sem penalidades graves registradas em ata.
          </div>
        )}
      </div>
    </div>
  );
};
