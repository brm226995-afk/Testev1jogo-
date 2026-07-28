import { GameState } from '../types';
import { Globe, Award, Star } from 'lucide-react';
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
    <div className="p-4 bg-gray-900 h-full overflow-y-auto text-white pb-24">
      <h2 className="text-2xl font-black text-yellow-400 mb-6 uppercase border-b-2 border-yellow-500 pb-2">Ranking Global</h2>
      
      <div className="space-y-6">
        {/* Club Ranking */}
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-lg">
          <h3 className="font-black text-blue-400 mb-4 flex items-center gap-2 uppercase"><Globe size={18}/> Ranking Mundial de Clubes</h3>
          <div className="space-y-1">
            {clubRanking.slice(0, 10).map((club, idx) => (
              <div key={club.name} className={`flex justify-between items-center p-2 rounded ${club.name === (gameState.teamName || 'Seu Time') ? 'bg-blue-900 border border-blue-500 font-bold' : 'bg-slate-900'}`}>
                <div className="flex gap-3">
                  <span className="text-gray-400 w-4 text-right">{idx + 1}</span>
                  <span className={`${club.name === (gameState.teamName || 'Seu Time') ? 'text-white' : 'text-gray-300'}`}>{club.name}</span>
                </div>
                <span className="text-blue-400 text-xs font-bold">{Math.floor(club.points).toLocaleString()} pts</span>
              </div>
            ))}
            <div className="text-center text-gray-500 text-xs pt-2">Exibindo Top 10 Mundial</div>
          </div>
        </div>

        {/* Coach Ranking */}
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-lg">
          <h3 className="font-black text-green-400 mb-4 flex items-center gap-2 uppercase"><Award size={18}/> Ranking de Treinadores</h3>
          <div className="space-y-1">
            {coachRanking.map((coach, idx) => (
              <div key={coach.name} className={`flex justify-between items-center p-2 rounded ${coach.name === (gameState.managerName || 'Você') ? 'bg-green-900 border border-green-500 font-bold' : 'bg-slate-900'}`}>
                <div className="flex gap-3">
                  <span className="text-gray-400 w-4 text-right">{idx + 1}</span>
                  <span className={`${coach.name === (gameState.managerName || 'Você') ? 'text-white' : 'text-gray-300'}`}>{coach.name}</span>
                </div>
                <span className="text-green-400 text-xs font-bold">{Math.floor(coach.points).toLocaleString()} pts</span>
              </div>
            ))}
          </div>
        </div>

        {/* Hall of Fame */}
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-lg">
          <h3 className="font-black text-yellow-500 mb-4 flex items-center gap-2 uppercase"><Star size={18}/> Hall da Fama</h3>
          <div className="space-y-2">
            {hallOfFame.map(legend => (
              <div key={legend.name} className="flex justify-between items-center bg-slate-900 p-3 rounded-lg border-l-4 border-yellow-500">
                <div>
                  <div className="font-black text-white">{legend.name}</div>
                  <div className="text-xs text-yellow-500 font-bold">{legend.desc}</div>
                </div>
                <div className="text-gray-500 font-bold text-sm bg-slate-800 px-2 py-1 rounded">Classe de {legend.year}</div>
              </div>
            ))}
            {gameState.trophies.length >= 10 && (
              <div className="flex justify-between items-center bg-gradient-to-r from-yellow-900 to-slate-900 p-3 rounded-lg border-l-4 border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)] animate-pulse">
                <div>
                  <div className="font-black text-yellow-400">{gameState.managerName || 'Você'}</div>
                  <div className="text-xs text-yellow-200 font-bold">Lenda do Futebol</div>
                </div>
                <div className="text-yellow-400 font-bold text-sm">Atual</div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
