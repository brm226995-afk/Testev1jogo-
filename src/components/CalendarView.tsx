import { MatchResult } from '../types';
import { fictionalBrazilianTeams } from '../data';

export const CalendarView = ({ matchHistory, currentDay }: { matchHistory: MatchResult[], currentDay: number }) => {
  // Generate some future matches deterministically based on teams
  const futureMatches = fictionalBrazilianTeams.slice(0, 10).map((team, idx) => ({
    day: currentDay + idx + 1,
    opponent: team
  }));

  return (
    <div className="p-4 bg-gray-900 h-full overflow-y-auto text-white">
      <h2 className="text-2xl mb-4 text-yellow-400 font-black uppercase">Calendário</h2>
      
      <div className="mb-6">
        <h3 className="text-lg font-bold mb-2 text-gray-400 uppercase">Partidas Anteriores</h3>
        {matchHistory.length === 0 ? (
          <div className="text-gray-500 italic p-4 bg-slate-800 rounded">Nenhuma partida jogada ainda.</div>
        ) : (
          <div className="flex flex-col gap-2">
            {matchHistory.map((match, idx) => (
              <div key={idx} className="bg-slate-800 p-3 rounded flex justify-between items-center shadow border-l-4 border-slate-600">
                <div className="text-xs text-gray-400">Dia {idx + 1}</div>
                <div className="flex-1 flex justify-center items-center gap-4">
                  <div className="font-bold text-right flex-1">Seu Time</div>
                  <div className="bg-black px-3 py-1 rounded text-yellow-400 font-black">
                    {match.homeScore} - {match.awayScore}
                  </div>
                  <div className="font-bold text-left flex-1">{match.opponentName || 'FC Opponent'}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 className="text-lg font-bold mb-2 text-green-400 uppercase">Próximos Jogos</h3>
        <div className="flex flex-col gap-2">
          {futureMatches.map((match, idx) => (
            <div key={idx} className={`bg-slate-800 p-3 rounded flex justify-between items-center shadow border-l-4 ${idx === 0 ? 'border-yellow-400' : 'border-slate-600'}`}>
              <div className="text-xs text-gray-400">Dia {match.day}</div>
              <div className="flex-1 flex justify-center items-center gap-4 opacity-80">
                <div className="font-bold text-right flex-1 text-gray-300">Seu Time</div>
                <div className="bg-slate-700 px-3 py-1 rounded text-gray-400 font-black">
                  VS
                </div>
                <div className="font-bold text-left flex-1 text-gray-300">{match.opponent}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
