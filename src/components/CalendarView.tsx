import { MatchResult } from '../types';
import { fictionalBrazilianTeams } from '../data';
import { Calendar, CheckCircle2, Clock, Trophy } from 'lucide-react';

export const CalendarView = ({ matchHistory, currentDay }: { matchHistory: MatchResult[], currentDay: number }) => {
  // Generate future matches deterministically based on teams
  const futureMatches = fictionalBrazilianTeams.slice(0, 10).map((team, idx) => ({
    day: currentDay + idx + 1,
    opponent: team
  }));

  return (
    <div className="p-4 sm:p-6 bg-slate-50 h-full overflow-y-auto text-slate-900 pb-28">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <Calendar size={22} />
            </span>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Calendário de Jogos</h2>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Histórico recente de resultados e cronograma das próximas rodadas.
          </p>
        </div>

        <div className="bg-white border border-slate-200 px-4 py-2 rounded-2xl shadow-sm flex items-center gap-2">
          <Clock size={16} className="text-emerald-600" />
          <span className="text-xs font-bold text-slate-700">Rodada Atual • Dia {currentDay}</span>
        </div>
      </div>

      {/* Match History */}
      <div className="mb-6">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-black uppercase text-emerald-700 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
            <CheckCircle2 size={18} className="text-emerald-600" /> Partidas Anteriores
          </h3>

          {matchHistory.length === 0 ? (
            <div className="text-slate-400 text-xs font-medium p-6 bg-slate-50 rounded-2xl text-center border border-slate-200">
              Nenhuma partida disputada até o momento.
            </div>
          ) : (
            <div className="space-y-3">
              {matchHistory.map((match, idx) => (
                <div 
                  key={idx} 
                  className="bg-slate-50 p-4 rounded-2xl border border-slate-200 hover:border-emerald-300 transition-all flex flex-col sm:flex-row items-center justify-between gap-3"
                >
                  <div className="bg-emerald-100 text-emerald-800 font-extrabold text-[11px] px-3 py-1 rounded-xl">
                    Rodada {idx + 1}
                  </div>

                  <div className="flex-1 flex items-center justify-center gap-4 w-full sm:w-auto">
                    <span className="font-extrabold text-slate-900 text-sm text-right flex-1">
                      Seu Time
                    </span>

                    <div className="bg-emerald-600 text-white font-black px-4 py-1.5 rounded-xl text-sm shadow-md">
                      {match.homeScore} x {match.awayScore}
                    </div>

                    <span className="font-extrabold text-slate-900 text-sm text-left flex-1">
                      {match.opponentName || 'Oponente'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Matches */}
      <div>
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-black uppercase text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
            <Trophy size={18} className="text-amber-500" /> Próximos Confrontos
          </h3>

          <div className="space-y-3">
            {futureMatches.map((match, idx) => (
              <div 
                key={idx} 
                className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row items-center justify-between gap-3 ${
                  idx === 0 
                    ? 'bg-emerald-50/80 border-emerald-300 shadow-sm' 
                    : 'bg-slate-50 border-slate-200 opacity-90'
                }`}
              >
                <div className={`font-black text-[11px] px-3 py-1 rounded-xl ${
                  idx === 0 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {idx === 0 ? 'Próximo Jogo • Dia ' + match.day : 'Dia ' + match.day}
                </div>

                <div className="flex-1 flex items-center justify-center gap-4 w-full sm:w-auto">
                  <span className="font-bold text-slate-800 text-sm text-right flex-1">
                    Seu Time
                  </span>

                  <div className="bg-slate-200 text-slate-700 px-3.5 py-1 rounded-xl font-black text-xs uppercase">
                    VS
                  </div>

                  <span className="font-bold text-slate-800 text-sm text-left flex-1">
                    {match.opponent}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
