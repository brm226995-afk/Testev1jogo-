const fs = require('fs');
let code = fs.readFileSync('src/components/TransferView.tsx', 'utf8');

const oldSubmitOffer = `  const submitOffer = () => {
    if (!negotiatingPlayer) return;
    
    // Simple logic: if salary is below their asking wage, they reject it.
    if (proposedSalary < negotiatingPlayer.wage * 0.9) {
      setNegotiationStatus('rejected');
    } else {
      setNegotiationStatus('success');
      setTimeout(() => {
        onBuy(negotiatingPlayer, proposedSalary, contractLength);
        setNegotiatingPlayer(null);
      }, 1500);
    }
  };`;

const newSubmitOffer = `  const submitOffer = () => {
    if (!negotiatingPlayer) return;
    
    // Rival bid logic
    if (negotiationStatus === 'idle' && Math.random() < 0.3) {
       setNegotiationStatus('rival');
       return;
    }

    if (proposedSalary < negotiatingPlayer.wage * 0.9) {
      setNegotiationStatus('rejected');
    } else {
      setNegotiationStatus('success');
      setTimeout(() => {
        onBuy(negotiatingPlayer, proposedSalary, contractLength);
        setNegotiatingPlayer(null);
      }, 1500);
    }
  };`;

code = code.replace(oldSubmitOffer, newSubmitOffer);

const oldRejectedUI = `{negotiationStatus === 'rejected' && (`;
const newRivalUI = `{negotiationStatus === 'rival' && (
                <div className="text-center py-6">
                  <div className="animate-pulse flex justify-center mb-4"><span className="text-5xl">⚠️</span></div>
                  <h4 className="text-xl font-black text-white mb-2">Concorrência!</h4>
                  <p className="text-gray-400 text-sm mb-6">Um clube rival ofereceu um contrato melhor. Você precisa aumentar o salário proposto!</p>
                  <button 
                    onClick={() => { setProposedSalary(proposedSalary * 1.2); setNegotiationStatus('idle'); }}
                    className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-6 py-2 rounded-lg"
                  >
                    Aumentar Proposta (+20%)
                  </button>
                </div>
              )}
              {negotiationStatus === 'rejected' && (`;

code = code.replace(oldRejectedUI, newRivalUI);

fs.writeFileSync('src/components/TransferView.tsx', code);
