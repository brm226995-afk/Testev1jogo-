import { GameState } from '../types';
import { Globe, Award, Star, Trophy } from 'lucide-react';
import { fictionalBrazilianTeams, fictionalBrazilianTeamsB, fictionalCopaTeams } from '../data';

export const RankingsView = ({ gameState }: { gameState: GameState }) => {
  // Generate pseudo-random rankings based on game state (day)
  const allTeams = [...fictionalBrazilianTeams, ...fictionalBrazilianTeamsB, ...fictionalCopaTeams];
  
  // Scramble teams deterministically based on day, keep user team at a spot depending on trophies
  const seed = Math.floor(gameState.day / 10);
  let clubRanking = allTeams.map((name, i) => ({
    name,
    points: 10000 - i * 150 + (Math.sin(i * seed) * 1000)
  })).sort((a,b) => b.points - a.points);
  
  // Insert player team
  const playerPoints = 5000 + (gameState.trophies.length * 1000) + (gameState.squad.reduce((a,b)=>a+b.rating, 0) * 10);
  clubRanking.push({ name: gameState.teamName || 'Seu Time', points: playerPoints });
  clubRanking = clubRanking.sort((a,b) => b.points - a.points);

  const coaches = ['Carlo Ancelote', 'Pep Gordiola', 'Jorge Jesus Cristo', 'Abel Ferreira Alves', 'Tite', 'Felipão Scolari'];
  let coachRanking = coaches.map((name, i) => ({
    name,
    points: 9000 - i * 300 + (Math.cos(i * seed) * 500)
  }));
  coachRanking.push({ name: gameState.managerName || 'Você', points: playerPoints });
  coachRanking = coachRanking.sort((a,b) => b.points - a.points);

  const hallOfFame = [
    { year: 1958, name: 'Pelé', desc: 'O Rei do Futebol' },
    { year: 1986, name: 'Maradona', desc: 'El Pibe de Oro' },
    { year: 2002, name: 'Ronaldo', desc: 'O Fenômeno' },
    { year: 2014, name: 'Messi', desc: 'La Pulga' },
    { year: 2016, name: 'Cristiano', desc: 'CR7' }
  ];

  return (
    <div className="p-4 sm:p-6 bg-slate-50 h-full overflow-y-auto text-slate-900 pb-28">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <span className="p-2.5 bg-amber-100 text-amber-800 rounded-2xl shadow-sm">
          <Trophy size={22} />
        </span>
        <div>
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Ranking Global</h2>
          <p className="text-xs text-slate-500 font-medium">Classificação internacional de clubes, técnicos e lendas.</p>
        </div>
      </div>
      
      <div className="space-y-6">
        {/* Club Ranking */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="font-black text-sm text-emerald-800 mb-4 flex items-center gap-2 uppercase tracking-wide border-b border-slate-100 pb-2">
            <Globe size={18} className="text-emerald-600"/> Ranking Mundial de Clubes
          </h3>
          <div className="space-y-1.5">
            {clubRanking.slice(0, 10).map((club, idx) => {
              const isUserTeam = club.name === (gameState.teamName || 'Seu Time');
              return (
                <div 
                  key={club.name} 
                  className={`flex justify-between items-center p-3 rounded-2xl transition-all ${
                    isUserTeam 
                      ? 'bg-emerald-50 border border-emerald-300 font-black text-slate-900' 
                      : 'bg-slate-50 border border-slate-100 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-5 text-right font-black text-xs ${isUserTeam ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {idx + 1}
                    </span>
                    <span className={`text-sm font-extrabold ${isUserTeam ? 'text-emerald-900' : 'text-slate-800'}`}>
                      {club.name}
                    </span>
                  </div>
                  <span className="text-emerald-700 text-xs font-black bg-emerald-100/60 px-2.5 py-1 rounded-xl">
                    {Math.floor(club.points).toLocaleString()} pts
                  </span>
                </div>
              );
            })}
            <div className="text-center text-slate-400 text-xs font-semibold pt-2">Exibindo Top 10 Mundial</div>
          </div>
        </div>

        {/* Coach Ranking */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="font-black text-sm text-slate-900 mb-4 flex items-center gap-2 uppercase tracking-wide border-b border-slate-100 pb-2">
            <Award size={18} className="text-emerald-600"/> Ranking de Treinadores
          </h3>
          <div className="space-y-1.5">
            {coachRanking.map((coach, idx) => {
              const isUserCoach = coach.name === (gameState.managerName || 'Você');
              return (
                <div 
                  key={coach.name} 
                  className={`flex justify-between items-center p-3 rounded-2xl transition-all ${
                    isUserCoach 
                      ? 'bg-emerald-50 border border-emerald-300 font-black text-slate-900' 
                      : 'bg-slate-50 border border-slate-100 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-5 text-right font-black text-xs ${isUserCoach ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {idx + 1}
                    </span>
                    <span className={`text-sm font-extrabold ${isUserCoach ? 'text-emerald-900' : 'text-slate-800'}`}>
                      {coach.name}
                    </span>
                  </div>
                  <span className="text-emerald-700 text-xs font-black bg-emerald-100/60 px-2.5 py-1 rounded-xl">
                    {Math.floor(coach.points).toLocaleString()} pts
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Hall of Fame */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="font-black text-sm text-amber-700 mb-4 flex items-center gap-2 uppercase tracking-wide border-b border-slate-100 pb-2">
            <Star size={18} className="text-amber-500"/> Hall da Fama do Futebol
          </h3>
          <div className="space-y-2">
            {hallOfFame.map(legend => (
              <div key={legend.name} className="flex justify-between items-center bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                <div>
                  <div className="font-black text-slate-900 text-sm">{legend.name}</div>
                  <div className="text-xs text-amber-600 font-bold">{legend.desc}</div>
                </div>
                <div className="text-slate-600 font-extrabold text-xs bg-white px-3 py-1 rounded-xl border border-slate-200 shadow-sm">
                  Classe de {legend.year}
                </div>
              </div>
            ))}
            {gameState.trophies.length >= 10 && (
              <div className="flex justify-between items-center bg-gradient-to-r from-amber-500 to-amber-600 text-white p-4 rounded-2xl shadow-md border border-amber-400 animate-pulse">
                <div>
                  <div className="font-black text-base">{gameState.managerName || 'Você'}</div>
                  <div className="text-xs text-amber-100 font-bold">Lenda Suprema do Futebol</div>
                </div>
                <div className="bg-white text-amber-900 font-black text-xs px-3 py-1 rounded-xl shadow-sm">
                  Hall da Fama
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
