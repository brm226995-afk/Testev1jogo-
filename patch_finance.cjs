const fs = require('fs');
let code = fs.readFileSync('src/components/FinanceView.tsx', 'utf8');

const regexStadium = /<h3 className="text-sm font-bold text-blue-400 mb-4 border-b border-slate-700 pb-2 uppercase flex items-center gap-2"><Building2 size=\{16\}\/> Estádio<\/h3>[\s\S]*?<\/div>/;

const newStadium = `<h3 className="text-sm font-bold text-blue-400 mb-4 border-b border-slate-700 pb-2 uppercase flex items-center gap-2"><Building2 size={16}/> Estádio</h3>
           <div className="mb-4">
              <label className="text-xs text-gray-400 block mb-1">Nome do Estádio</label>
              <input type="text" value={gameState.stadiumName || 'Arena Principal'} onChange={(e) => setGameState({...gameState, stadiumName: e.target.value})} className="w-full bg-slate-700 border border-slate-600 rounded p-2 text-sm text-white" />
           </div>
           <div className="mb-2 text-sm">Capacidade Atual: <span className="font-bold text-white">{capacity.toLocaleString()} lugares</span></div>
           <div className="mb-4 text-sm">Nível: {currentLvl} / 5</div>
           {currentLvl < 5 ? (
              <button 
                onClick={handleUpgradeStadium}
                disabled={gameState.balance < nextCost}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:opacity-50 text-white font-bold py-2 px-4 rounded-xl transition-colors text-xs uppercase"
              >
                Expandir Estádio (Custo: €{nextCost.toLocaleString()})
              </button>
           ) : (
              <div className="text-green-400 text-sm font-bold bg-green-900/20 p-2 rounded-xl text-center border border-green-500/30">Estádio no Nível Máximo (60.000)!</div>
           )}
        </div>`;

code = code.replace(regexStadium, newStadium);

const regexSponsors = /const sponsors = \[[\s\S]*?\];/;
const newSponsors = `const sponsors = [
    { name: 'Giga Cola', goal: 'Paga €150.000 por cada partida jogada', pay: 150000, perMatch: true },
    { name: 'AeroLinhas', goal: 'Vençer 5 partidas para bônus', pay: 200000 },
    { name: 'Banco Ouro', goal: 'Vençer 10 partidas para bônus', pay: 300000 }
  ];`;
code = code.replace(regexSponsors, newSponsors);

const regexSponsorRender = /<div className="text-sm mt-2 text-gray-300">Progresso da Meta: \{gameState\.sponsorProgress || 0\} vitórias<\/div>/;
const newSponsorRender = `<div className="text-sm mt-2 text-gray-300">{gameState.activeSponsor === 'Giga Cola' ? 'Paga €150.000 a cada partida jogada!' : \`Progresso da Meta: \${gameState.sponsorProgress || 0} vitórias\`}</div>`;
code = code.replace(regexSponsorRender, newSponsorRender);

fs.writeFileSync('src/components/FinanceView.tsx', code);
