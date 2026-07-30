import React, { useState, useEffect } from 'react';
import { GameState } from '../types';
import { Building2, Ticket, TrendingUp, Handshake, ShoppingBag, Users as UsersIcon, DollarSign, ArrowUpRight, ArrowDownRight, Award, Sparkles } from 'lucide-react';

interface FinanceViewProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  squadWage: number;
}

export const FinanceView = ({ gameState, setGameState, squadWage }: FinanceViewProps) => {
  const [tempStadiumName, setTempStadiumName] = useState(gameState.stadiumName ?? 'Arena Principal');
  
  useEffect(() => {
    if (gameState.stadiumName !== undefined) {
      setTempStadiumName(gameState.stadiumName);
    }
  }, [gameState.stadiumName]);

  const stadiumCapacities = [0, 5000, 15000, 30000, 50000, 60000];
  const stadiumCosts = [0, 0, 50000, 150000, 300000, 600000];
  
  const currentLvl = gameState.stadiumLevel || 1;
  const capacity = stadiumCapacities[currentLvl];
  const nextCost = currentLvl < 5 ? stadiumCosts[currentLvl + 1] : 0;
  
  const ticketPrice = gameState.ticketPrice || 50;
  const expectedAttendance = Math.floor(capacity * (1 - (ticketPrice - 20)/100));
  const matchIncome = Math.max(0, Math.min(capacity, expectedAttendance)) * ticketPrice;
  
  const shirtPrice = gameState.shirtPrice || 80;
  const expectedShirtsSold = Math.floor(capacity * 0.05 * (1 - (shirtPrice - 50)/150));
  const shirtIncome = Math.max(0, expectedShirtsSold) * shirtPrice;

  const kitSuppliers = [
    { name: 'Nuke', bonus: 15000 },
    { name: 'Abidas', bonus: 14000 },
    { name: 'Poma', bonus: 12000 }
  ];
  const kitBonus = kitSuppliers.find(k => k.name === gameState.kitSupplier)?.bonus || 0;

  const fanPrice = gameState.fanMembershipPrice || 30;
  const fanPerks = gameState.fanMembershipPerks;
  const expectedFans = Math.floor(capacity * 0.2 * (fanPerks ? 1.5 : 1) * (1 - (fanPrice - 20)/100));
  const fanIncome = Math.max(0, expectedFans) * fanPrice;
  const fanCost = fanPerks ? Math.max(0, expectedFans) * 10 : 0;
  
  const handleUpgradeStadium = () => {
     if (currentLvl < 5 && gameState.balance >= nextCost) {
        setGameState({ ...gameState, balance: gameState.balance - nextCost, stadiumLevel: currentLvl + 1 });
     }
  };

  const handleTicketChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     setGameState({ ...gameState, ticketPrice: Number(e.target.value) });
  };

  const handleShirtPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     setGameState({ ...gameState, shirtPrice: Number(e.target.value) });
  };

  const handleFanPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     setGameState({ ...gameState, fanMembershipPrice: Number(e.target.value) });
  };

  const handleSelectKit = (kit: string) => {
     setGameState({ ...gameState, kitSupplier: kit });
  };

  const handleTogglePerks = () => {
     setGameState({ ...gameState, fanMembershipPerks: !gameState.fanMembershipPerks });
  };

  const sponsors = [
    { name: 'Giga Coca', goal: 'Paga €150.000 fixos por cada partida jogada', pay: 150000, perMatch: true },
    { name: 'AeroLinhas', goal: 'Vencer 5 partidas para bônus de €200.000', pay: 200000 },
    { name: 'Banco Ouro', goal: 'Vencer 10 partidas para bônus de €300.000', pay: 300000 }
  ];

  const handleSelectSponsor = (sponsorName: string) => {
     setGameState({ ...gameState, activeSponsor: sponsorName, sponsorProgress: 0 });
  };

  const totalPredictedIncome = matchIncome + shirtIncome + fanIncome + kitBonus;
  const totalPredictedExpenses = squadWage + (currentLvl * 500) + fanCost;
  const netProfit = totalPredictedIncome - totalPredictedExpenses;

  return (
    <div className="p-4 sm:p-6 bg-slate-50 h-full flex flex-col text-slate-900 overflow-y-auto pb-28">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <DollarSign size={22} />
            </span>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Finanças & Gestão do Clube</h2>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">Gerencie orçamento, patrocinadores, produtos e expansão do estádio.</p>
        </div>

        {/* Balance Card */}
        <div className="bg-white border-2 border-emerald-200 px-6 py-3 rounded-2xl shadow-md flex items-center gap-4">
          <div className="w-10 h-10 bg-emerald-500 text-white rounded-xl flex items-center justify-center font-black">
            €
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Saldo do Cofre</div>
            <div className={`text-2xl font-black ${gameState.balance >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              € {gameState.balance.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Stadium & Tickets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        {/* Stadium Card */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
           <h3 className="text-sm font-black text-emerald-700 mb-4 border-b border-slate-100 pb-2 uppercase flex items-center gap-2">
             <Building2 size={18} className="text-emerald-600" /> Infraestrutura & Estádio
           </h3>
           <div className="mb-4">
              <label className="text-xs text-slate-500 font-bold block mb-1">Nome Oficial do Estádio</label>
              <input 
                type="text" 
                value={tempStadiumName} 
                onChange={(e) => {
                  const newName = e.target.value;
                  setTempStadiumName(newName);
                  setGameState({ ...gameState, stadiumName: newName });
                }} 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-500" 
                placeholder="Ex: Arena do Dragão"
              />
           </div>
           
           <div className="flex justify-between items-center text-xs mb-2">
             <span className="text-slate-500 font-medium">Capacidade Atual:</span>
             <span className="font-extrabold text-slate-900">{capacity.toLocaleString()} lugares</span>
           </div>
           <div className="flex justify-between items-center text-xs mb-4">
             <span className="text-slate-500 font-medium">Nível da Instalação:</span>
             <span className="bg-emerald-100 text-emerald-800 font-black px-2.5 py-0.5 rounded-full text-[11px]">Nível {currentLvl} / 5</span>
           </div>

           {currentLvl < 5 ? (
              <button 
                onClick={handleUpgradeStadium}
                disabled={gameState.balance < nextCost}
                className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-200 disabled:text-slate-400 text-white font-black py-3 px-4 rounded-xl shadow-md transition-all text-xs uppercase active:scale-95 flex items-center justify-center gap-2"
              >
                <Sparkles size={16} /> Expandir Estádio (Custo: €{nextCost.toLocaleString()})
              </button>
           ) : (
              <div className="text-emerald-700 text-xs font-black bg-emerald-50 p-3 rounded-xl text-center border border-emerald-200">
                🏆 Estádio em Capacidade Máxima (60.000 torcedores)!
              </div>
           )}
        </div>

        {/* Tickets Card */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
           <h3 className="text-sm font-black text-emerald-700 mb-4 border-b border-slate-100 pb-2 uppercase flex items-center gap-2">
             <Ticket size={18} className="text-emerald-600" /> Preço de Ingressos
           </h3>
           <div className="mb-2 text-sm flex justify-between items-center">
              <span className="text-xs text-slate-500 font-bold">Preço do Ingresso:</span>
              <span className="font-black text-emerald-600 text-base">€ {ticketPrice}</span>
           </div>
           <input 
             type="range" 
             min="10" 
             max="150" 
             value={ticketPrice} 
             onChange={handleTicketChange} 
             className="w-full accent-emerald-600 mb-4 cursor-pointer" 
           />
           <div className="bg-emerald-50/70 p-3 rounded-2xl border border-emerald-100 text-xs text-slate-600 font-medium flex items-center justify-between">
             <span>Renda estimada/jogo em casa:</span>
             <strong className="text-emerald-700 font-black text-sm">€ {matchIncome.toLocaleString()}</strong>
           </div>
        </div>
      </div>

      {/* Merchandising & Fan Club */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        {/* Kit & Merch */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
           <h3 className="text-sm font-black text-emerald-700 mb-4 border-b border-slate-100 pb-2 uppercase flex items-center gap-2">
             <ShoppingBag size={18} className="text-emerald-600" /> Loja & Uniformes
           </h3>
           
           <div className="mb-4">
             <div className="text-xs font-bold text-slate-500 mb-2">Fornecedor de Material Esportivo:</div>
             <div className="flex gap-2">
               {kitSuppliers.map(kit => (
                 <button 
                   key={kit.name}
                   onClick={() => handleSelectKit(kit.name)}
                   className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition-all ${
                     gameState.kitSupplier === kit.name 
                       ? 'bg-emerald-600 text-white shadow-md' 
                       : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                   }`}
                 >
                   {kit.name} (+€{kit.bonus/1000}k)
                 </button>
               ))}
             </div>
           </div>

           <div className="mb-2 text-sm flex justify-between items-center">
              <span className="text-xs text-slate-500 font-bold">Preço da Camisa:</span>
              <span className="font-black text-emerald-600 text-base">€ {shirtPrice}</span>
           </div>
           <input 
             type="range" 
             min="30" 
             max="250" 
             value={shirtPrice} 
             onChange={handleShirtPriceChange} 
             className="w-full accent-emerald-600 mb-3 cursor-pointer" 
           />
           <div className="text-xs text-slate-500 font-medium">Vendas estimadas: <strong className="text-emerald-700 font-bold">€{shirtIncome.toLocaleString()}</strong> por jogo</div>
        </div>

        {/* Sócio Torcedor */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
           <h3 className="text-sm font-black text-emerald-700 mb-4 border-b border-slate-100 pb-2 uppercase flex items-center gap-2">
             <UsersIcon size={18} className="text-emerald-600" /> Sócio-Torcedor
           </h3>
           <div className="mb-2 text-sm flex justify-between items-center">
              <span className="text-xs text-slate-500 font-bold">Mensalidade do Sócio:</span>
              <span className="font-black text-emerald-600 text-base">€ {fanPrice}</span>
           </div>
           <input 
             type="range" 
             min="10" 
             max="100" 
             value={fanPrice} 
             onChange={handleFanPriceChange} 
             className="w-full accent-emerald-600 mb-4 cursor-pointer" 
           />
           
           <label className="flex items-center gap-2.5 text-xs font-bold text-slate-700 cursor-pointer mb-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
             <input type="checkbox" checked={fanPerks || false} onChange={handleTogglePerks} className="rounded accent-emerald-600 w-4 h-4" />
             Dar kit especial (Camisa, Caneca, Descontos)
           </label>
           <div className="text-xs text-slate-500 font-medium">Renda estimada: <strong className="text-emerald-700">€{fanIncome.toLocaleString()}</strong> | Custo: <strong className="text-rose-600">€{fanCost.toLocaleString()}</strong></div>
        </div>
      </div>

      {/* Sponsors */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm mb-6">
         <h3 className="text-sm font-black text-emerald-700 mb-4 border-b border-slate-100 pb-2 uppercase flex items-center gap-2">
           <Handshake size={18} className="text-emerald-600" /> Patrocínio Master
         </h3>
         
         {gameState.activeSponsor ? (
            <div className="text-center p-5 border-2 border-emerald-300 rounded-2xl bg-emerald-50/50">
               <div className="font-black text-xl text-emerald-800">{gameState.activeSponsor}</div>
               <div className="text-xs font-bold mt-1 text-emerald-600">Patrocinador Oficial Ativo</div>
               <div className="text-xs text-slate-500 mt-2 font-medium">Você recebe o pagamento do patrocinador conforme os resultados das partidas!</div>
            </div>
         ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
               {sponsors.map(sp => (
                 <div key={sp.name} className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-center flex flex-col justify-between hover:border-emerald-400 transition-all">
                    <div>
                      <div className="font-black text-slate-900 mb-1 text-base">{sp.name}</div>
                      <div className="text-xs text-slate-500 font-medium mb-2">{sp.goal}</div>
                    </div>
                    <div className="mt-2">
                      <div className="font-black text-emerald-600 text-lg mb-2">€ {sp.pay.toLocaleString()}</div>
                      <button 
                        onClick={() => handleSelectSponsor(sp.name)} 
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold py-2 rounded-xl uppercase transition-all shadow-md active:scale-95"
                      >
                        Assinar Contrato
                      </button>
                    </div>
                 </div>
               ))}
            </div>
         )}
      </div>

      {/* Financial Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-black text-emerald-700 mb-3 border-b border-slate-100 pb-2 uppercase flex items-center gap-1.5">
            <ArrowUpRight size={18} className="text-emerald-600" /> Receitas Previstas
          </h3>
          <div className="space-y-2 text-xs font-semibold">
            <div className="flex justify-between text-slate-600">
              <span>Bilheteria:</span>
              <span className="text-emerald-600 font-black">+ € {matchIncome.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Venda de Camisas:</span>
              <span className="text-emerald-600 font-black">+ € {shirtIncome.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Sócio-Torcedor:</span>
              <span className="text-emerald-600 font-black">+ € {fanIncome.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Bônus Material Esportivo:</span>
              <span className="text-emerald-600 font-black">+ € {kitBonus.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-black text-rose-600 mb-3 border-b border-slate-100 pb-2 uppercase flex items-center gap-1.5">
            <ArrowDownRight size={18} className="text-rose-600" /> Despesas (Por Partida)
          </h3>
          <div className="space-y-2 text-xs font-semibold">
            <div className="flex justify-between text-slate-600">
              <span>Folha Salarial do Elenco:</span>
              <span className="text-rose-600 font-black">- € {squadWage.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Manutenção do Estádio:</span>
              <span className="text-rose-600 font-black">- € {(currentLvl * 500).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Custo Prêmios Sócio:</span>
              <span className="text-rose-600 font-black">- € {fanCost.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
