const fs = require('fs');
let code = fs.readFileSync('src/components/FinanceView.tsx', 'utf8');

const importReplacement = `import { Building2, Ticket, TrendingUp, Handshake, ShoppingBag, Users as UsersIcon } from 'lucide-react';`;
code = code.replace(`import { Building2, Ticket, TrendingUp, Handshake } from 'lucide-react';`, importReplacement);

// Inside FinanceView before return:
const logicReplacement = `  const handleTicketChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const sponsors = [`;
code = code.replace(/const handleTicketChange[^]*?const sponsors = \[/, logicReplacement);

// Calculate extra income in FinanceView
const incomeReplacement = `  const matchIncome = Math.max(0, Math.min(capacity, expectedAttendance)) * ticketPrice;
  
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
  const fanCost = fanPerks ? Math.max(0, expectedFans) * 10 : 0; // Cost of giving shirts/mugs
  
  const handleUpgradeStadium`;
code = code.replace(/const matchIncome =[^]*?const handleUpgradeStadium/, incomeReplacement);

// Add the Marketing UI
const marketingUI = `      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-slate-800 p-4 rounded shadow border border-slate-700">
           <h3 className="text-sm font-bold text-pink-400 mb-4 border-b border-slate-700 pb-2 uppercase flex items-center gap-2"><ShoppingBag size={16}/> Loja & Uniformes</h3>
           
           <div className="mb-4">
             <div className="text-xs text-gray-400 mb-2">Fornecedor de Material Esportivo:</div>
             <div className="flex gap-2">
               {kitSuppliers.map(kit => (
                 <button 
                   key={kit.name}
                   onClick={() => handleSelectKit(kit.name)}
                   className={\`flex-1 py-1 rounded text-xs font-bold \${gameState.kitSupplier === kit.name ? 'bg-pink-600 text-white' : 'bg-slate-700 text-gray-400'}\`}
                 >
                   {kit.name} (+€{kit.bonus/1000}k)
                 </button>
               ))}
             </div>
           </div>

           <div className="mb-2 text-sm flex justify-between items-center">
              <span>Preço da Camisa:</span>
              <span className="font-bold text-pink-400">€ {shirtPrice}</span>
           </div>
           <input type="range" min="30" max="250" value={shirtPrice} onChange={handleShirtPriceChange} className="w-full mb-2" />
           <div className="text-xs text-gray-400 italic">Vendas estimadas: €{shirtIncome.toLocaleString()} / jogo</div>
        </div>

        <div className="bg-slate-800 p-4 rounded shadow border border-slate-700">
           <h3 className="text-sm font-bold text-purple-400 mb-4 border-b border-slate-700 pb-2 uppercase flex items-center gap-2"><UsersIcon size={16}/> Sócio-Torcedor</h3>
           <div className="mb-2 text-sm flex justify-between items-center">
              <span>Mensalidade do Sócio:</span>
              <span className="font-bold text-purple-400">€ {fanPrice}</span>
           </div>
           <input type="range" min="10" max="100" value={fanPrice} onChange={handleFanPriceChange} className="w-full mb-4" />
           
           <label className="flex items-center gap-2 text-sm cursor-pointer mb-2">
             <input type="checkbox" checked={fanPerks || false} onChange={handleTogglePerks} className="rounded" />
             Dar prêmios (Camisa, Caneca, Descontos)
           </label>
           <div className="text-xs text-gray-400 italic">Renda estimada: €{fanIncome.toLocaleString()} | Custo: €{fanCost.toLocaleString()}</div>
        </div>
      </div>

      <div className="bg-slate-800`;
code = code.replace(`<div className="bg-slate-800 p-4 rounded shadow border border-slate-700 mb-6">
         <h3 className="text-sm font-bold text-yellow-400`, marketingUI + ` p-4 rounded shadow border border-slate-700 mb-6">
         <h3 className="text-sm font-bold text-yellow-400`);

const extraIncomeDisplay = `<span className="text-gray-400">Bilheteria (Média):</span>
            <span className="text-green-400 font-bold">+ € {matchIncome.toLocaleString()}</span>
          </div>
          <div className="flex justify-between mb-2 text-sm">
            <span className="text-gray-400">Venda de Camisas:</span>
            <span className="text-green-400 font-bold">+ € {shirtIncome.toLocaleString()}</span>
          </div>
          <div className="flex justify-between mb-2 text-sm">
            <span className="text-gray-400">Sócio-Torcedor:</span>
            <span className="text-green-400 font-bold">+ € {fanIncome.toLocaleString()}</span>
          </div>
          <div className="flex justify-between mb-2 text-sm">
            <span className="text-gray-400">Bônus Fornecedor:</span>
            <span className="text-green-400 font-bold">+ € {kitBonus.toLocaleString()}</span>
          </div>`;

code = code.replace(/<span className="text-gray-400">Bilheteria \(Média\):<\/span>[\s\S]*?<span className="text-green-400 font-bold">\+ € \{matchIncome.toLocaleString\(\)\}<\/span>[\s\S]*?<\/div>/, extraIncomeDisplay);

const extraExpenseDisplay = `<span className="text-gray-400">Manutenção Estádio:</span>
            <span className="text-red-400 font-bold">- € {currentLvl * 500}</span>
          </div>
          <div className="flex justify-between mb-2 text-sm">
            <span className="text-gray-400">Custo Prêmios Sócio:</span>
            <span className="text-red-400 font-bold">- € {fanCost.toLocaleString()}</span>
          </div>`;
code = code.replace(/<span className="text-gray-400">Manutenção Estádio:<\/span>[\s\S]*?<span className="text-red-400 font-bold">- € \{currentLvl \* 500\}<\/span>[\s\S]*?<\/div>/, extraExpenseDisplay);

fs.writeFileSync('src/components/FinanceView.tsx', code);
