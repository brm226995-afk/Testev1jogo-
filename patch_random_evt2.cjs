const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldSetGameState = `    setGameState(prev => ({
      ...prev,
      balance: prev.balance + profit + winBonus,
      day: prev.day + 1,
      league: newLeague,
      messages: newMessages,
      trophies: newTrophies
    }));`;

const newSetGameState = `    let eventMessage = null;
    let eventBalanceMod = 0;
    if (Math.random() < 0.2) {
       const eventTypes = [
         { title: "Lesão Grave!", desc: "Um de seus jogadores machucou o joelho.", type: "BAD", balance: -5000 },
         { title: "Escândalo na Mídia!", desc: "Jogador foi pego na balada. Multa aplicada.", type: "BAD", balance: -15000 },
         { title: "Mudança de Presidente!", desc: "Novo presidente assumiu e injetou fundos no clube!", type: "GOOD", balance: 50000 },
         { title: "Novo Patrocinador!", desc: "Uma empresa local ofereceu um patrocínio extra.", type: "GOOD", balance: 25000 }
       ];
       const evt = eventTypes[Math.floor(Math.random() * eventTypes.length)];
       eventBalanceMod = evt.balance;
       newMessages.push({
         id: Math.random().toString(),
         sender: 'Notícias do Clube',
         subject: evt.title,
         body: evt.desc,
         read: false,
         day: gameState.day
       });
    }

    setGameState(prev => ({
      ...prev,
      squad: prev.squad.map(p => ({ ...p, trainedThisMatch: false })),
      balance: prev.balance + profit + winBonus + eventBalanceMod,
      day: prev.day + 1,
      league: newLeague,
      messages: newMessages,
      trophies: newTrophies
    }));`;

code = code.replace(oldSetGameState, newSetGameState);

fs.writeFileSync('src/App.tsx', code);
