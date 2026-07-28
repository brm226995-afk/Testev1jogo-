const fs = require('fs');

const content = `import React from 'react';
import { GameState } from '../types';
import { Building2, Ticket, TrendingUp, Handshake } from 'lucide-react';

interface FinanceViewProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  squadWage: number;
}

export const FinanceView = ({ gameState, setGameState, squadWage }: FinanceViewProps) => {
  const stadiumCapacities = [0, 5000, 15000, 30000, 50000, 80000];
  const stadiumCosts = [0, 0, 50000, 150000, 300000, 600000];
  
  const currentLvl = gameState.stadiumLevel || 1;
  const capacity = stadiumCapacities[currentLvl];
  const nextCost = currentLvl < 5 ? stadiumCosts[currentLvl + 1] : 0;
  
  const ticketPrice = gameState.ticketPrice || 50;
  const expectedAttendance = Math.floor(capacity * (1 - (ticketPrice - 20)/100)); // simple formula
  const matchIncome = Math.max(0, Math.min(capacity, expectedAttendance)) * ticketPrice;
  
  const handleUpgradeStadium = () => {
     if (currentLvl < 5 && gameState.balance >= nextCost) {
        setGameState({ ...gameState, balance: gameState.balance - nextCost, stadiumLevel: currentLvl + 1 });
     }
  };

  const handleTicketChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     setGameState({ ...gameState, ticketPrice: Number(e.target.value) });
  };

  const sponsors = [
    { name: 'Giga Cola', goal: 'Vencer 3 partidas', pay: 100000, target: 3 },
    { name: 'AeroLinhas', goal: 'Vencer 5 partidas', pay: 200000, target: 5 },
    { name: 'Banco Ouro', goal: 'Vencer 10 partidas', pay: 300000, target: 10 }
  ];

  const handleSelectSponsor = (sponsorName: string) => {
     setGameState({ ...gameState, activeSponsor: sponsorName, sponsorProgress: 0 });
  };

  return (
    <div className="p-4 bg-gray-900 h-full flex flex-col text-white overflow-y-auto pb-24">
      <h2 className="text-2xl mb-6 text-yellow-400 font-black uppercase">Clube & Finanças</h2>
      
      <div className="bg-slate-800 p-6 rounded shadow border-l-4 border-yellow-400 mb-6 flex flex-col items-center">
        <div className="text-gray-400 text-xs font-bold uppercase mb-2">Saldo Atual do Clube</div>
        <div className={\`text-4xl font-black \${gameState.balance >= 0 ? 'text-green-400' : 'text-red-400'}\`}>
          € {gameState.balance.toLocaleString()}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-slate-800 p-4 rounded shadow border border-slate-700">
           <h3 className="text-sm font-bold text-blue-400 mb-4 border-b border-slate-700 pb-2 uppercase flex items-center gap-2"><Building2 size={16}/> Estádio</h3>
           <div className="mb-2 text-sm">Capacidade Atual: <span className="font-bold text-white">{capacity.toLocaleString()} lugares</span></div>
           <div className="mb-4 text-sm">Nível: {currentLvl} / 5</div>
           {currentLvl < 5 ? (
              <button 
                onClick={handleUpgradeStadium}
                disabled={gameState.balance < nextCost}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 disabled:opacity-50 text-white font-bold py-2 px-4 rounded transition-colors text-xs uppercase"
              >
                Expandir Estádio (Custo: €{nextCost.toLocaleString()})
              </button>
           ) : (
              <div className="text-green-400 text-sm font-bold">Estádio no Nível Máximo!</div>
           )}
        </div>

        <div className="bg-slate-800 p-4 rounded shadow border border-slate-700">
           <h3 className="text-sm font-bold text-green-400 mb-4 border-b border-slate-700 pb-2 uppercase flex items-center gap-2"><Ticket size={16}/> Ingressos</h3>
           <div className="mb-2 text-sm flex justify-between items-center">
              <span>Valor do Ingresso:</span>
              <span className="font-bold text-green-400">€ {ticketPrice}</span>
           </div>
           <input type="range" min="10" max="150" value={ticketPrice} onChange={handleTicketChange} className="w-full mb-4" />
           <div className="text-xs text-gray-400 italic">Previsão de público e renda na próxima partida em casa: €{matchIncome.toLocaleString()}</div>
        </div>
      </div>

      <div className="bg-slate-800 p-4 rounded shadow border border-slate-700 mb-6">
         <h3 className="text-sm font-bold text-yellow-400 mb-4 border-b border-slate-700 pb-2 uppercase flex items-center gap-2"><Handshake size={16}/> Patrocínio Master</h3>
         
         {gameState.activeSponsor ? (
            <div className="text-center p-4 border border-yellow-500/30 rounded bg-slate-900">
               <div className="font-bold text-lg text-yellow-400">{gameState.activeSponsor}</div>
               <div className="text-sm mt-2 text-gray-300">Progresso da Meta: {gameState.sponsorProgress || 0} vitórias</div>
               <div className="text-xs text-gray-500 mt-2">Cumpra a meta para receber o bônus!</div>
            </div>
         ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
               {sponsors.map(sp => (
                 <div key={sp.name} className="bg-slate-900 border border-slate-700 p-3 rounded text-center flex flex-col justify-between">
                    <div>
                      <div className="font-bold text-white mb-1">{sp.name}</div>
                      <div className="text-xs text-gray-400">{sp.goal}</div>
                    </div>
                    <div className="mt-3">
                      <div className="font-black text-green-400 mb-2">€{sp.pay.toLocaleString()}</div>
                      <button onClick={() => handleSelectSponsor(sp.name)} className="w-full bg-yellow-600 hover:bg-yellow-500 text-white text-[10px] font-bold py-1.5 rounded uppercase">Assinar</button>
                    </div>
                 </div>
               ))}
            </div>
         )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
        <div className="bg-slate-800 p-4 rounded shadow border border-slate-700">
          <h3 className="text-sm font-bold text-green-400 mb-4 border-b border-slate-700 pb-2 uppercase">Receitas Previstas</h3>
          <div className="flex justify-between mb-2 text-sm">
            <span className="text-gray-400">Bilheteria (Média):</span>
            <span className="text-green-400 font-bold">+ € {matchIncome.toLocaleString()}</span>
          </div>
        </div>
        <div className="bg-slate-800 p-4 rounded shadow border border-slate-700">
          <h3 className="text-sm font-bold text-red-400 mb-4 border-b border-slate-700 pb-2 uppercase">Despesas (Por Partida)</h3>
          <div className="flex justify-between mb-2 text-sm">
            <span className="text-gray-400">Salários:</span>
            <span className="text-red-400 font-bold">- € {squadWage.toLocaleString()}</span>
          </div>
          <div className="flex justify-between mb-2 text-sm">
            <span className="text-gray-400">Manutenção Estádio:</span>
            <span className="text-red-400 font-bold">- € {currentLvl * 500}</span>
          </div>
        </div>
      </div>
      
    </div>
  );
};
`;

fs.writeFileSync('src/components/FinanceView.tsx', content);
