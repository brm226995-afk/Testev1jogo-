const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const targetStr = `      squad: prev.squad.map(p => {
        let newRating = p.rating;
        // National Team player gets bonus
        if (p.id === prev.nationalPlayerId && Math.random() < 0.5) newRating++;
        
        if (isWin && Math.random() < 0.2) newRating = Math.min(99, newRating + 1);
        else if (!isWin && !isDraw && Math.random() < 0.1) newRating = Math.max(40, newRating - 1);
        
        return {
          ...p,
          rating: newRating,
          value: newRating * 1000,
          trainedThisMatch: false
        };
      }),`;

const newStr = `      squad: prev.squad.map(p => {
        let newRating = p.rating;
        // National Team player gets bonus
        if (p.id === prev.nationalPlayerId && Math.random() < 0.5) newRating++;
        
        if (isWin && Math.random() < 0.2) newRating = Math.min(99, newRating + 1);
        else if (!isWin && !isDraw && Math.random() < 0.1) newRating = Math.max(40, newRating - 1);
        
        let newAge = p.age || 20;
        if ((prev.day + 1) % 5 === 0) newAge += 1; // Age up every 5 matches for faster progression

        return {
          ...p,
          rating: newRating,
          age: newAge,
          value: newRating * 1000,
          trainedThisMatch: false
        };
      }),`;

code = code.replace(targetStr, newStr);

fs.writeFileSync('src/App.tsx', code);
