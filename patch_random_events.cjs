const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const targetStr = `      setGameState({
        ...gameState,
        squad: gameState.squad.map(p => ({ ...p, trainedThisMatch: false })),
        balance: gameState.balance + profit + winBonus,`;

const newStr = `      let newBalance = gameState.balance + profit + winBonus;
      let newMessages = [...(gameState.messages || [])];
      let eventMessage = null;

      // Random Events
      if (Math.random() < 0.1) {
         const eventTypes = [
           { title: "Lesão Grave!", desc: "Um de seus jogadores machucou o joelho e ficará fora.", type: "BAD" },
           { title: "Escândalo na Mídia!", desc: "Jogador foi pego na balada. A moral do time caiu.", type: "BAD" },
           { title: "Mudança de Presidente!", desc: "Novo presidente assumiu e injetou fundos no clube!", type: "GOOD" },
           { title: "Novo Patrocinador Menor", desc: "Uma padaria local ofereceu um patrocínio extra.", type: "GOOD" }
         ];
         const evt = eventTypes[Math.floor(Math.random() * eventTypes.length)];
         eventMessage = evt;
         
         if (evt.type === 'GOOD' && evt.title.includes('Presidente')) {
            newBalance += 100000;
         } else if (evt.type === 'GOOD') {
            newBalance += 20000;
         } else if (evt.type === 'BAD') {
            newBalance -= 10000; // Multas ou custos médicos
         }
         
         newMessages.push({
           id: Date.now().toString(),
           sender: 'Notícias',
           subject: evt.title,
           content: evt.desc,
           date: \`Dia \${gameState.day + 1}\`,
           read: false
         });
      }

      setGameState({
        ...gameState,
        squad: gameState.squad.map(p => ({ ...p, trainedThisMatch: false })),
        balance: newBalance,`;

code = code.replace(targetStr, newStr);

// Wait, newMessages is already used in App.tsx inside handleMatchEnd:
// const newMessages = [...gameState.messages, { ... }];
// So I should replace the messages array.
