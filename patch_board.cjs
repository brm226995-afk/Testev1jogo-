const fs = require('fs');

const code = `import React, { useState } from 'react';
import { GameState } from '../types';
import { Briefcase, Landmark, Globe, CheckCircle, Users, ChevronLeft } from 'lucide-react';

export const BoardView = ({ gameState, setGameState }: { gameState: GameState, setGameState: any }) => {
  const [fundsRequested, setFundsRequested] = useState(false);
  const [callupRequested, setCallupRequested] = useState(false);
  const [selectedNationalPlayer, setSelectedNationalPlayer] = useState('');
  
  const [showPresidentVote, setShowPresidentVote] = useState(false);
  const [showOwnerSell, setShowOwnerSell] = useState(false);

  const [presidentSalary, setPresidentSalary] = useState(50000);
  const [presidentTerm, setPresidentTerm] = useState(24);

  const presidents = [
    { name: 'Ricardo Jovem', age: 20, desc: 'Visão moderna e foco em marketing' },
    { name: 'Carlos Estrategista', age: 29, desc: 'Equilíbrio financeiro' },
    { name: 'Antônio Experiente', age: 30, desc: 'Foco no futebol clássico e base' }
  ];

  const owners = [
    { name: 'Magnata do Petróleo', desc: 'Injeta rios de dinheiro no clube.' },
    { name: 'Fundo de Investimento Americano', desc: 'Foco em lucro e venda de jogadores.' },
    { name: 'Bilionário da Tecnologia', desc: 'Usa dados e analytics para o time.' },
    { name: 'Consórcio Local', desc: 'Mantém as raízes do clube vivas.' }
  ];

  const handleRequestFunds = () => {
    if (fundsRequested) return;
    setFundsRequested(true);
    const success = Math.random() > 0.5;
    if (success) {
      setGameState({ ...gameState, balance: gameState.balance + 50000 });
      alert("A diretoria aprovou seu pedido! +€50.000 liberados.");
    } else {
      alert("A diretoria recusou seu pedido de fundos. Melhore os resultados primeiro!");
    }
  };

  const handleCallup = () => {
    if (!selectedNationalPlayer) return;
    setGameState({ ...gameState, nationalPlayerId: selectedNationalPlayer });
    setCallupRequested(true);
    alert("Jogador convocado com sucesso para a Seleção!");
  };

  const handleSelectPresident = (p: any) => {
    setGameState({
       ...gameState,
       president: { name: p.name, age: p.age, salary: presidentSalary, termMonths: presidentTerm }
    });
    alert(\`\${p.name} foi eleito o novo presidente do clube por \${presidentTerm} meses com salário de €\${presidentSalary.toLocaleString()}!\`);
    setShowPresidentVote(false);
  };

  const handleSelectOwner = (o: any) => {
    setGameState({
       ...gameState,
       balance: gameState.balance + 500000,
       isDirector: true
    });
    alert(\`O clube foi vendido para \${o.name}! Foram injetados €500.000. Você agora atua como DIRETOR do clube!\`);
    setShowOwnerSell(false);
  };

  const currentNationalPlayer = gameState.squad.find(p => p.id === gameState.nationalPlayerId);

  if (showPresidentVote) {
     return (
       <div className="p-4 bg-slate-950 h-full flex flex-col text-white overflow-y-auto pb-24">
          <button onClick={() => setShowPresidentVote(false)} className="flex items-center gap-2 text-gray-400 hover:text-white mb-6">
             <ChevronLeft size={20} /> Voltar
          </button>
          <h2 className="text-2xl mb-6 text-purple-400 font-black uppercase">Eleições Presidenciais</h2>
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 mb-6">
             <h3 className="font-bold text-yellow-400 mb-4">Definir Contrato Presidencial</h3>
             <label className="block text-xs text-gray-400 mb-1">Salário Mensal (€)</label>
             <input type="range" min="10000" max="200000" step="10000" value={presidentSalary} onChange={e => setPresidentSalary(Number(e.target.value))} className="w-full mb-2" />
             <div className="font-bold text-white mb-4">€ {presidentSalary.toLocaleString()}</div>
             
             <label className="block text-xs text-gray-400 mb-1">Tempo de Mandato (Meses)</label>
             <input type="range" min="12" max="60" step="12" value={presidentTerm} onChange={e => setPresidentTerm(Number(e.target.value))} className="w-full mb-2" />
             <div className="font-bold text-white mb-4">{presidentTerm} Meses</div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
             {presidents.map(p => (
                <div key={p.name} className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex flex-col justify-between">
                   <div>
                     <div className="font-black text-lg text-white">{p.name}</div>
                     <div className="text-sm text-purple-400 font-bold mb-2">{p.age} anos</div>
                     <div className="text-xs text-gray-400 mb-4">{p.desc}</div>
                   </div>
                   <button onClick={() => handleSelectPresident(p)} className="w-full bg-purple-600 hover:bg-purple-500 font-bold py-2 rounded-lg text-sm">Votar neste Candidato</button>
                </div>
             ))}
          </div>
       </div>
     );
  }

  if (showOwnerSell) {
     return (
       <div className="p-4 bg-slate-950 h-full flex flex-col text-white overflow-y-auto pb-24">
          <button onClick={() => setShowOwnerSell(false)} className="flex items-center gap-2 text-gray-400 hover:text-white mb-6">
             <ChevronLeft size={20} /> Voltar
          </button>
          <h2 className="text-2xl mb-2 text-rose-400 font-black uppercase">Vender o Clube (SAF)</h2>
          <p className="text-sm text-gray-400 mb-6">Ao vender o clube, novos donos injetam <span className="font-bold text-green-400">€500.000</span>. Você se tornará o Diretor de Futebol.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
             {owners.map(o => (
                <div key={o.name} className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex flex-col justify-between">
                   <div>
                     <div className="font-black text-lg text-white mb-2">{o.name}</div>
                     <div className="text-xs text-gray-400 mb-4">{o.desc}</div>
                   </div>
                   <button onClick={() => handleSelectOwner(o)} className="w-full bg-rose-600 hover:bg-rose-500 font-bold py-2 rounded-lg text-sm">Aceitar Proposta (€500k)</button>
                </div>
             ))}
          </div>
       </div>
     );
  }

  return (
    <div className="p-4 bg-slate-950 h-full flex flex-col text-white overflow-y-auto pb-24">
      <h2 className="text-2xl mb-2 text-yellow-400 font-black uppercase flex items-center gap-2"><Briefcase size={24}/> Reunião com a Diretoria</h2>
      {gameState.isDirector && <div className="mb-4 text-rose-400 font-bold text-sm bg-rose-900/20 p-2 rounded border border-rose-900/50">Você está atuando como Diretor de Futebol (SAF).</div>}
      {gameState.president && <div className="mb-6 text-purple-400 font-bold text-sm bg-purple-900/20 p-2 rounded border border-purple-900/50">Presidente Atual: {gameState.president.name} ({gameState.president.age} anos) - Mandato: {gameState.president.termMonths} meses</div>}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Funds Request */}
        <div className="bg-slate-900 p-6 rounded-2xl shadow border border-slate-800">
           <h3 className="font-bold text-lg mb-2 flex items-center gap-2 text-green-400"><Landmark size={20}/> Solicitar Fundos</h3>
           <p className="text-sm text-gray-400 mb-4">Peça um adiantamento financeiro para a diretoria.</p>
           <button
             onClick={handleRequestFunds}
             disabled={fundsRequested}
             className="w-full bg-green-600 hover:bg-green-500 disabled:bg-slate-700 disabled:text-gray-500 font-bold p-3 rounded-xl uppercase transition-colors"
           >
             {fundsRequested ? 'Pedido Realizado' : 'Pedir €50.000'}
           </button>
        </div>

        {/* National Team */}
        <div className="bg-slate-900 p-6 rounded-2xl shadow border border-slate-800">
           <h3 className="font-bold text-lg mb-2 flex items-center gap-2 text-blue-400"><Globe size={20}/> Seleção</h3>
           <p className="text-sm text-gray-400 mb-4">Indique um jogador do seu time para a Seleção Nacional.</p>
           
           {currentNationalPlayer ? (
             <div className="bg-blue-900/30 p-4 rounded-xl border border-blue-500/50 flex items-center gap-4">
                <CheckCircle size={32} className="text-green-400" />
                <div>
                  <div className="font-bold text-white">{currentNationalPlayer.name}</div>
                  <div className="text-xs text-blue-300">Convocado para a Seleção</div>
                </div>
             </div>
           ) : (
             <div className="flex flex-col gap-2">
               <select
                 className="bg-slate-800 border border-slate-700 p-3 rounded-xl w-full"
                 value={selectedNationalPlayer}
                 onChange={e => setSelectedNationalPlayer(e.target.value)}
               >
                 <option value="">Selecione um jogador...</option>
                 {gameState.squad.map(p => (
                   <option key={p.id} value={p.id}>{p.name} (OVR {p.rating})</option>
                 ))}
               </select>
               <button
                 onClick={handleCallup}
                 disabled={!selectedNationalPlayer || callupRequested}
                 className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 font-bold p-3 rounded-xl uppercase"
               >
                 Indicar Jogador
               </button>
             </div>
           )}
        </div>

        {/* Board Actions */}
        <div className="bg-slate-900 p-6 rounded-2xl shadow border border-slate-800 md:col-span-2">
           <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-purple-400"><Users size={20}/> Gestão Superior</h3>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => setShowPresidentVote(true)}
                className="w-full bg-purple-600 hover:bg-purple-500 font-bold p-4 rounded-xl uppercase transition-colors flex flex-col items-center justify-center gap-2"
              >
                <span>Votar para Novo Presidente</span>
                <span className="text-[10px] text-purple-200 font-normal normal-case">Convoque eleições presidenciais</span>
              </button>
              
              {!gameState.isDirector && (
                <button
                  onClick={() => setShowOwnerSell(true)}
                  className="w-full bg-rose-600 hover:bg-rose-500 font-bold p-4 rounded-xl uppercase transition-colors flex flex-col items-center justify-center gap-2"
                >
                  <span>Mudar Dono do Clube (SAF)</span>
                  <span className="text-[10px] text-rose-200 font-normal normal-case">Venda o clube para investidores</span>
                </button>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};
`;
fs.writeFileSync('src/components/BoardView.tsx', code);
