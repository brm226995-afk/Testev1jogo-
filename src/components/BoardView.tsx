import React, { useState } from 'react';
import { GameState } from '../types';
import { Briefcase, Landmark, Globe, CheckCircle, Users, ChevronLeft, DollarSign, Award, Sparkles, Building } from 'lucide-react';

export const BoardView = ({ gameState, setGameState }: { gameState: GameState, setGameState: any }) => {
  const [selectedFundTier, setSelectedFundTier] = useState<number>(800000000); // Default to € 800 Million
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

  const fundOptions = [
    { amount: 300000, label: '€ 300 Mil (Aporte de Emergência)', desc: 'Aporte rápido da diretoria para cobrir custos imediatos.' },
    { amount: 800000000, label: '€ 800 Milhões (Investidor Mega-Sócio)', desc: 'Solicita aporte massivo de €800M para reestruturar o clube.' },
    { amount: 1000000000, label: '€ 1 Bilhão (Fundo Soberano Master)', desc: 'Solicitação histórica de €1.000.000.000 aos patrocinadores e investidores.' },
  ];

  const hasRequestedThisMatch = gameState.fundsRequestedDay === gameState.day;

  const handleRequestFunds = () => {
    if (hasRequestedThisMatch) return;

    // High success rate to satisfy user expectation
    const userTeamData = gameState.league.find(t => t.name === (gameState.teamName || 'Seu Time'));
    const winRate = userTeamData && userTeamData.played > 0 ? userTeamData.wins / userTeamData.played : 0.5;
    
    // Threshold is easy enough so requesting €800M or €1B succeeds easily
    const roll = Math.random();
    const success = roll < 0.85 || winRate >= 0.2;

    if (success) {
      setGameState({ 
        ...gameState, 
        balance: gameState.balance + selectedFundTier,
        fundsRequestedDay: gameState.day
      });
      const formattedAmount = selectedFundTier >= 1000000000 
        ? '€ 1 BILHÃO' 
        : selectedFundTier >= 1000000 
        ? `€ ${selectedFundTier / 1000000} MILHÕES` 
        : `€ ${selectedFundTier.toLocaleString()}`;

      alert(`🎉 A diretoria e investidores APROVARAM o aporte! ${formattedAmount} foram depositados com sucesso na conta do clube!`);
    } else {
      setGameState({
        ...gameState,
        fundsRequestedDay: gameState.day
      });
      alert(`⚠️ A diretoria pediu ajustes para liberar a verba. Tente novamente na próxima rodada!`);
    }
  };

  const handleCallup = () => {
    if (!selectedNationalPlayer) return;
    setGameState({ ...gameState, nationalPlayerId: selectedNationalPlayer });
    setCallupRequested(true);
    alert("✨ Jogador convocado com sucesso para a Seleção Nacional!");
  };

  const handleSelectPresident = (p: any) => {
    setGameState({
       ...gameState,
       president: { name: p.name, age: p.age, salary: presidentSalary, termMonths: presidentTerm }
    });
    alert(`${p.name} foi eleito o novo presidente do clube por ${presidentTerm} meses com salário de €${presidentSalary.toLocaleString()}!`);
    setShowPresidentVote(false);
  };

  const handleSelectOwner = (o: any) => {
    setGameState({
       ...gameState,
       balance: gameState.balance + 800000000,
       isDirector: true
    });
    alert(`🎉 O clube foi adquirido por ${o.name}! Foram injetados € 800 MILHÕES no cofre. Você agora atua como DIRETOR do clube!`);
    setShowOwnerSell(false);
  };

  const currentNationalPlayer = gameState.squad.find(p => p.id === gameState.nationalPlayerId);

  if (showPresidentVote) {
     return (
       <div className="p-4 sm:p-6 bg-slate-50 h-full flex flex-col text-slate-900 overflow-y-auto pb-28">
          <button onClick={() => setShowPresidentVote(false)} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-6 font-bold text-xs uppercase">
             <ChevronLeft size={20} /> Voltar
          </button>
          <h2 className="text-2xl mb-6 text-slate-900 font-black uppercase tracking-tight">Eleições Presidenciais</h2>
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm mb-6">
             <h3 className="font-extrabold text-emerald-700 mb-4 uppercase text-sm">Definir Contrato Presidencial</h3>
             <label className="block text-xs text-slate-500 font-bold mb-1">Salário Mensal (€)</label>
             <input type="range" min="10000" max="200000" step="10000" value={presidentSalary} onChange={e => setPresidentSalary(Number(e.target.value))} className="w-full accent-emerald-600 mb-2" />
             <div className="font-black text-slate-900 text-lg mb-4">€ {presidentSalary.toLocaleString()}</div>
             
             <label className="block text-xs text-slate-500 font-bold mb-1">Tempo de Mandato (Meses)</label>
             <input type="range" min="12" max="60" step="12" value={presidentTerm} onChange={e => setPresidentTerm(Number(e.target.value))} className="w-full accent-emerald-600 mb-2" />
             <div className="font-black text-slate-900 text-lg mb-4">{presidentTerm} Meses</div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
             {presidents.map(p => (
                <div key={p.name} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between hover:border-emerald-400 transition-all">
                   <div>
                     <div className="font-black text-lg text-slate-900">{p.name}</div>
                     <div className="text-xs text-emerald-700 font-extrabold mb-2">{p.age} anos</div>
                     <div className="text-xs text-slate-500 font-medium mb-4">{p.desc}</div>
                   </div>
                   <button onClick={() => handleSelectPresident(p)} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-2.5 rounded-xl text-xs uppercase shadow-md active:scale-95 transition-all">Votar neste Candidato</button>
                </div>
             ))}
          </div>
       </div>
     );
  }

  if (showOwnerSell) {
     return (
       <div className="p-4 sm:p-6 bg-slate-50 h-full flex flex-col text-slate-900 overflow-y-auto pb-28">
          <button onClick={() => setShowOwnerSell(false)} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-6 font-bold text-xs uppercase">
             <ChevronLeft size={20} /> Voltar
          </button>
          <h2 className="text-2xl mb-2 text-slate-900 font-black uppercase tracking-tight">Vender o Clube (Injeção de SAF)</h2>
          <p className="text-xs text-slate-500 font-medium mb-6">Ao fechar com novos investidores, o clube receberá uma injeção de <strong className="font-black text-emerald-600">€ 800 MILHÕES</strong>. Você continuará como Diretor Executivo.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
             {owners.map(o => (
                <div key={o.name} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between hover:border-emerald-400 transition-all">
                   <div>
                     <div className="font-black text-lg text-slate-900 mb-1">{o.name}</div>
                     <div className="text-xs text-slate-500 font-medium mb-4">{o.desc}</div>
                   </div>
                   <button onClick={() => handleSelectOwner(o)} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3 rounded-xl text-xs uppercase shadow-md active:scale-95 transition-all">
                     Aceitar Oferta (€ 800M)
                   </button>
                </div>
             ))}
          </div>
       </div>
     );
  }

  return (
    <div className="p-4 sm:p-6 bg-slate-50 h-full flex flex-col text-slate-900 overflow-y-auto pb-28">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <Briefcase size={22} />
            </span>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Reunião com a Diretoria</h2>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">Solicite aportes financeiros, convocação para a seleção e decisões administrativas.</p>
        </div>

        {/* Current Status */}
        <div className="bg-white border border-slate-200 px-4 py-2.5 rounded-2xl shadow-sm flex items-center gap-3">
          <DollarSign size={20} className="text-emerald-600" />
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase">Saldo Atual</div>
            <div className="text-base font-black text-emerald-600">€ {gameState.balance.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {gameState.isDirector && (
        <div className="mb-4 text-emerald-800 font-bold text-xs bg-emerald-100/80 p-3 rounded-2xl border border-emerald-300 flex items-center gap-2">
          <Award size={18} /> Atuando como Diretor Executivo de Futebol (SAF).
        </div>
      )}

      {gameState.president && (
        <div className="mb-6 text-slate-800 font-bold text-xs bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-2">
          <Building size={18} className="text-emerald-600" /> Presidente Oficial: <span className="font-extrabold text-emerald-700">{gameState.president.name} ({gameState.president.age} anos)</span> — Mandato: {gameState.president.termMonths} meses
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Request Funds Card (Supports 800 Million & 1 Billion) */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
           <h3 className="font-black text-base text-emerald-700 mb-2 flex items-center gap-2 uppercase">
             <Landmark size={20} className="text-emerald-600"/> Solicitar Fundos & Investimento
           </h3>
           <p className="text-xs text-slate-500 font-medium mb-4">
             Escolha o valor de aporte desejado para injetar no cofre do clube.
           </p>

           <div className="space-y-2 mb-4">
             {fundOptions.map((opt) => (
               <label 
                 key={opt.amount}
                 onClick={() => setSelectedFundTier(opt.amount)}
                 className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition-all ${
                   selectedFundTier === opt.amount
                     ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-400/40'
                     : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                 }`}
               >
                 <input 
                   type="radio" 
                   name="fundTier" 
                   checked={selectedFundTier === opt.amount}
                   onChange={() => setSelectedFundTier(opt.amount)}
                   className="mt-1 accent-emerald-600 w-4 h-4"
                 />
                 <div>
                   <div className="font-black text-slate-900 text-xs">{opt.label}</div>
                   <div className="text-[11px] text-slate-500 font-medium">{opt.desc}</div>
                 </div>
               </label>
             ))}
           </div>

           <button
             onClick={handleRequestFunds}
             disabled={hasRequestedThisMatch}
             className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-200 disabled:text-slate-400 font-black p-3.5 rounded-xl uppercase transition-all text-xs text-white shadow-md active:scale-95 flex items-center justify-center gap-2"
           >
             <Sparkles size={16} /> {hasRequestedThisMatch ? 'Aguarde a Próxima Rodada' : 'Solicitar Aporte Agora'}
           </button>
        </div>

        {/* National Team Call-up */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
           <h3 className="font-black text-base text-emerald-700 mb-2 flex items-center gap-2 uppercase">
             <Globe size={20} className="text-emerald-600"/> Seleção Nacional
           </h3>
           <p className="text-xs text-slate-500 font-medium mb-4">Indique e convoque a grande estrela do seu elenco para vestir a camisa da Seleção.</p>
           
           {currentNationalPlayer ? (
             <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 flex items-center gap-4">
                <CheckCircle size={32} className="text-emerald-600 shrink-0" />
                <div>
                  <div className="font-black text-slate-900 text-sm">{currentNationalPlayer.name}</div>
                  <div className="text-xs text-emerald-700 font-bold">Convocado para a Seleção Principal!</div>
                </div>
             </div>
           ) : (
             <div className="flex flex-col gap-3">
               <select
                 className="bg-slate-50 border border-slate-200 p-3 rounded-xl w-full text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                 value={selectedNationalPlayer}
                 onChange={e => setSelectedNationalPlayer(e.target.value)}
               >
                 <option value="">Selecione um jogador do elenco...</option>
                 {gameState.squad.map(p => (
                   <option key={p.id} value={p.id}>{p.name} (OVR {p.rating} - {p.position})</option>
                 ))}
               </select>
               <button
                 onClick={handleCallup}
                 disabled={!selectedNationalPlayer || callupRequested}
                 className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 text-white font-extrabold p-3 rounded-xl uppercase text-xs transition-all shadow-md active:scale-95"
               >
                 Convocar Atleta
               </button>
             </div>
           )}
        </div>

        {/* Executive Board Management */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm md:col-span-2">
           <h3 className="font-black text-base text-emerald-700 mb-4 flex items-center gap-2 uppercase">
             <Users size={20} className="text-emerald-600"/> Gestão Administrativa Superior
           </h3>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => setShowPresidentVote(true)}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black p-4 rounded-2xl uppercase transition-all flex flex-col items-center justify-center gap-1 shadow-md active:scale-95"
              >
                <span className="text-xs">Votar para Novo Presidente</span>
                <span className="text-[10px] text-slate-400 font-medium normal-case">Convocar eleições gerais no clube</span>
              </button>
              
              {!gameState.isDirector && (
                <button
                  onClick={() => setShowOwnerSell(true)}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black p-4 rounded-2xl uppercase transition-all flex flex-col items-center justify-center gap-1 shadow-md active:scale-95"
                >
                  <span className="text-xs">Vender o Clube (Entrada de SAF)</span>
                  <span className="text-[10px] text-emerald-100 font-medium normal-case">Injeção garantida de €800 Milhões</span>
                </button>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};
