import { useState } from 'react';
import { fictionalBrazilianTeams, fictionalBrazilianTeamsB } from '../data';

export const Onboarding = ({ onComplete }: { onComplete: (teamName: string, managerName: string) => void }) => {
  const [teamName, setTeamName] = useState(fictionalBrazilianTeams[0]);
  const [managerName, setManagerName] = useState('GABRIEL BIEL');
  
  const allTeams = [...fictionalBrazilianTeams, ...fictionalBrazilianTeamsB].sort();

  return (
    <div className="flex flex-col h-screen w-screen max-w-[500px] mx-auto bg-gray-900 relative font-sans text-white items-center justify-center p-6">
      <div className="bg-slate-800 p-6 rounded-xl shadow-2xl w-full border border-yellow-500 text-center">
        <h1 className="text-3xl font-black text-yellow-400 mb-6 uppercase">Retro Manager</h1>
        
        <div className="mb-4 text-left">
          <label className="block text-gray-400 text-sm font-bold mb-2 uppercase">Nome do Treinador</label>
          <input 
            type="text" 
            value={managerName} 
            onChange={(e) => setManagerName(e.target.value)} 
            className="w-full bg-slate-900 border-2 border-slate-700 p-3 rounded font-bold text-white focus:border-yellow-400 outline-none"
            placeholder="Seu nome..."
          />
        </div>

        <div className="mb-8 text-left">
          <label className="block text-gray-400 text-sm font-bold mb-2 uppercase">Escolha seu Clube (Fictício)</label>
          <select 
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            className="w-full bg-slate-900 border-2 border-slate-700 p-3 rounded font-bold text-white focus:border-yellow-400 outline-none"
          >
            {allTeams.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <button 
          onClick={() => onComplete(teamName, managerName || 'Treinador')}
          className="w-full bg-green-600 hover:bg-green-500 text-white font-black py-4 rounded shadow-lg uppercase tracking-wider transition-colors"
        >
          Iniciar Carreira
        </button>
      </div>
    </div>
  );
};
