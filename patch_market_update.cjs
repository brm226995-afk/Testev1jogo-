const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const targetStr = `      squad: prev.squad.map(p => ({ ...p, trainedThisMatch: false })),`;
const newStr = `      squad: prev.squad.map(p => {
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

code = code.replace(targetStr, newStr);

fs.writeFileSync('src/App.tsx', code);
