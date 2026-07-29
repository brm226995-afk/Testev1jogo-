import { GameState, MatchResult } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const StatisticsView = ({ gameState, matchHistory }: { gameState: GameState, matchHistory: MatchResult[] }) => {
  // We want to show team's performance over the last 10 games
  // For the chart, let's plot "Points Accumulated" or "Goals Scored" in the last 10 games.
  // We can calculate points for the last 10 games.
  
  const last10Matches = matchHistory.slice(-10);
  
  let currentPoints = 0;
  const chartData = last10Matches.map((match, idx) => {
     const isWin = match.homeScore > match.awayScore;
     const isDraw = match.homeScore === match.awayScore;
     const points = isWin ? 3 : isDraw ? 1 : 0;
     currentPoints += points;
     
     return {
        name: `Jogo ${idx + 1}`,
        pontos: currentPoints,
        gols: match.homeScore,
        resultado: isWin ? 'Vitória' : isDraw ? 'Empate' : 'Derrota'
     };
  });

  return (
    <div className="p-4 bg-gray-900 h-full overflow-y-auto text-white pb-24">
      <h2 className="text-2xl text-yellow-400 font-black uppercase mb-6">Estatísticas da Temporada</h2>
      
      <div className="bg-slate-800 p-4 rounded-xl shadow-lg border border-slate-700 mb-6">
         <h3 className="text-sm font-bold text-gray-300 uppercase mb-4">Evolução de Pontos (Últimos 10 Jogos)</h3>
         {last10Matches.length === 0 ? (
            <div className="text-gray-500 text-sm italic text-center py-10">Nenhuma partida jogada ainda.</div>
         ) : (
            <div className="h-64 w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                     <Line type="monotone" dataKey="pontos" stroke="#eab308" strokeWidth={3} dot={{ r: 4, fill: "#eab308" }} activeDot={{ r: 6 }} />
                     <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                     <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                     <YAxis stroke="#94a3b8" tick={{ fontSize: 10 }} />
                     <Tooltip 
                        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
                        itemStyle={{ color: '#eab308', fontWeight: 'bold' }}
                        labelStyle={{ color: '#cbd5e1', marginBottom: '4px' }}
                     />
                  </LineChart>
               </ResponsiveContainer>
            </div>
         )}
      </div>

      <div className="bg-slate-800 p-4 rounded-xl shadow-lg border border-slate-700">
         <h3 className="text-sm font-bold text-gray-300 uppercase mb-4">Gols Marcados (Últimos 10 Jogos)</h3>
         {last10Matches.length === 0 ? (
            <div className="text-gray-500 text-sm italic text-center py-10">Nenhuma partida jogada ainda.</div>
         ) : (
            <div className="h-64 w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                     <Line type="stepAfter" dataKey="gols" stroke="#22c55e" strokeWidth={3} dot={{ r: 4, fill: "#22c55e" }} activeDot={{ r: 6 }} />
                     <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                     <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                     <YAxis stroke="#94a3b8" tick={{ fontSize: 10 }} />
                     <Tooltip 
                        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
                        itemStyle={{ color: '#22c55e', fontWeight: 'bold' }}
                        labelStyle={{ color: '#cbd5e1', marginBottom: '4px' }}
                     />
                  </LineChart>
               </ResponsiveContainer>
            </div>
         )}
      </div>
    </div>
  );
};
