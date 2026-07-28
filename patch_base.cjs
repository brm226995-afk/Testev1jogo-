const fs = require('fs');
let code = fs.readFileSync('src/components/TransferView.tsx', 'utf8');

// Add BASE tab button
code = code.replace(
  "onClick={() => setActiveTab('SELL')}",
  "onClick={() => setActiveTab('SELL')}"
); // This won't do anything just to find.

const newTabs = `<button 
          onClick={() => setActiveTab('SELL')} 
          className={\`px-4 py-2 rounded-lg font-bold text-xs uppercase shadow transition-colors whitespace-nowrap \${activeTab === 'SELL' ? 'bg-red-600 text-white' : 'bg-slate-800 text-gray-400 hover:bg-slate-700'}\`}
        >
          Vender
        </button>
        <button 
          onClick={() => setActiveTab('BASE')} 
          className={\`px-4 py-2 rounded-lg font-bold text-xs uppercase shadow transition-colors whitespace-nowrap \${activeTab === 'BASE' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-gray-400 hover:bg-slate-700'}\`}
        >
          Categorias de Base
        </button>`;

code = code.replace(/<button\s*onClick=\{\(\) => setActiveTab\('SELL'\)\}[^>]*>[\s\S]*?<\/button>/, newTabs);

const baseContent = `      {activeTab === 'BASE' && (
        <div className="flex-1 flex flex-col overflow-hidden p-4 bg-slate-800 rounded-xl border border-cyan-500/30">
          <h3 className="text-xl font-black text-cyan-400 mb-2 uppercase tracking-wider">Seleções de Base</h3>
          <p className="text-gray-400 text-sm mb-6">Promova jovens talentos das categorias de base. Investir na base revela jogadores de 16-18 anos com potencial.</p>
          
          <div className="flex flex-col gap-4">
            <button 
              onClick={() => {
                if (balance >= 50000) {
                  const newYouth = generatePlayer(Math.random() * 20 + 45, undefined, 16);
                  setGameState(prev => ({
                    ...prev,
                    balance: prev.balance - 50000,
                    squad: [...prev.squad, newYouth],
                    messages: [...prev.messages, {
                      id: Math.random().toString(),
                      sender: 'Base',
                      subject: 'Jovem Promovido!',
                      body: \`O jogador \${newYouth.name} (OVR \${newYouth.rating}, Idade \${newYouth.age}) foi promovido ao time principal.\`,
                      read: false,
                      day: prev.day
                    }]
                  }));
                }
              }}
              disabled={balance < 50000}
              className="bg-slate-700 hover:bg-slate-600 disabled:bg-gray-800 disabled:text-gray-600 p-4 rounded-xl flex justify-between items-center border border-cyan-500/20"
            >
              <div className="text-left">
                <div className="font-bold text-white uppercase text-sm">Peneira Padrão</div>
                <div className="text-xs text-gray-400 mt-1">Gera jogador (OVR 45-65)</div>
              </div>
              <div className="text-cyan-400 font-black text-lg">€ 50,000</div>
            </button>

            <button 
              onClick={() => {
                if (balance >= 250000) {
                  const newYouth = generatePlayer(Math.random() * 15 + 60, undefined, 16);
                  setGameState(prev => ({
                    ...prev,
                    balance: prev.balance - 250000,
                    squad: [...prev.squad, newYouth],
                    messages: [...prev.messages, {
                      id: Math.random().toString(),
                      sender: 'Base',
                      subject: 'Joia da Base Promovida!',
                      body: \`O jogador \${newYouth.name} (OVR \${newYouth.rating}, Idade \${newYouth.age}) subiu aos profissionais com status de craque.\`,
                      read: false,
                      day: prev.day
                    }]
                  }));
                }
              }}
              disabled={balance < 250000}
              className="bg-slate-700 hover:bg-slate-600 disabled:bg-gray-800 disabled:text-gray-600 p-4 rounded-xl flex justify-between items-center border border-yellow-500/20"
            >
              <div className="text-left">
                <div className="font-bold text-yellow-400 uppercase text-sm">Investimento Pesado na Base</div>
                <div className="text-xs text-gray-400 mt-1">Gera promessa (OVR 60-75)</div>
              </div>
              <div className="text-yellow-400 font-black text-lg">€ 250,000</div>
            </button>
          </div>
        </div>
      )}
      
      {activeTab === 'SELL' && (`;

code = code.replace("{activeTab === 'SELL' && (", baseContent);

code = code.replace("useState<'MARKET' | 'SELL' | 'SCOUT'>(defaultTab)", "useState<'MARKET' | 'SELL' | 'SCOUT' | 'BASE'>(defaultTab)");

fs.writeFileSync('src/components/TransferView.tsx', code);
