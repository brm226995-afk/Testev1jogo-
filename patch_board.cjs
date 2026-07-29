const fs = require('fs');
let code = fs.readFileSync('src/components/BoardView.tsx', 'utf8');

const newCode = `import React, { useState } from 'react';
import { GameState } from '../types';
import { Briefcase, Landmark, Globe, CheckCircle, Users } from 'lucide-react';

export const BoardView = ({ gameState, setGameState }: { gameState: GameState, setGameState: any }) => {
  const [fundsRequested, setFundsRequested] = useState(false);
  const [callupRequested, setCallupRequested] = useState(false);
  const [selectedNationalPlayer, setSelectedNationalPlayer] = useState('');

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
    alert("Jogador convocado com sucesso para a Seleção Brasileira!");
  };

  const handleChangePresident = () => {
    if (window.confirm("Você tem certeza que deseja convocar uma eleição para mudar o Presidente do Clube?")) {
      alert("O conselho aprovou a mudança! O novo presidente prometeu investir mais nas categorias de base.");
    }
  };

  const handleChangeOwner = () => {
    if (window.confirm("Você quer colocar o clube à venda para novos donos (SAF)?")) {
      alert("Clube vendido para um grupo investidor! Um bônus de €1.000.000 foi injetado.");
      setGameState({ ...gameState, balance: gameState.balance + 1000000 });
    }
  };

  const currentNationalPlayer = gameState.squad.find(p => p.id === gameState.nationalPlayerId);

  return (
    <div className="p-4 bg-slate-950 h-full flex flex-col text-white overflow-y-auto pb-24">
      <h2 className="text-2xl mb-6 text-yellow-400 font-black uppercase flex items-center gap-2"><Briefcase size={24}/> Reunião com a Diretoria</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Funds Request */}
        <div className="bg-slate-900 p-6 rounded-2xl shadow border border-slate-800">
           <h3 className="font-bold text-lg mb-2 flex items-center gap-2 text-green-400"><Landmark size={20}/> Solicitar Fundos</h3>
           <p className="text-sm text-gray-400 mb-4">Peça um adiantamento financeiro para a diretoria. O sucesso depende da sua moral no clube.</p>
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
           <p className="text-sm text-gray-400 mb-4">Indique um jogador do seu time para a Seleção Nacional. Ele terá bônus de performance!</p>
           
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
                onClick={handleChangePresident}
                className="w-full bg-purple-600 hover:bg-purple-500 font-bold p-4 rounded-xl uppercase transition-colors flex flex-col items-center justify-center gap-2"
              >
                <span>Votar para Novo Presidente</span>
                <span className="text-[10px] text-purple-200 font-normal normal-case">Convoque eleições presidenciais</span>
              </button>
              <button 
                onClick={handleChangeOwner}
                className="w-full bg-rose-600 hover:bg-rose-500 font-bold p-4 rounded-xl uppercase transition-colors flex flex-col items-center justify-center gap-2"
              >
                <span>Mudar Dono do Clube (SAF)</span>
                <span className="text-[10px] text-rose-200 font-normal normal-case">Venda o clube para investidores</span>
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};
`
fs.writeFileSync('src/components/BoardView.tsx', newCode);
