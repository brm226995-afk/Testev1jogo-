const fs = require('fs');
let code = fs.readFileSync('src/components/MatchEngine.tsx', 'utf8');

const oldRefLogic = `      if (Math.random() < 0.001 && celebrationTimer.current <= 0 && matchTime > 5 && matchTime < matchMinutes - 5) {
        const events = ['Falta Perigosa!', 'Impedimento!', 'Pênalti!'];
        const evt = events[Math.floor(Math.random() * events.length)];
        setRefereeEvent(evt);
        celebrationTimer.current = 3000;
        resetPositions();
        if (evt === 'Pênalti!') {
           if (Math.random() > 0.5) homeScore++; else awayScore++;
           setScore({ home: homeScore, away: awayScore });
        }
      }`;

const newRefLogic = `      if (Math.random() < 0.0015 && celebrationTimer.current <= 0 && matchTime > 5 && matchTime < matchMinutes - 5) {
        const events = ['Falta Perigosa!', 'Impedimento!', 'Pênalti!', 'VAR: Analisando...', 'VAR: Analisando...'];
        const evt = events[Math.floor(Math.random() * events.length)];
        
        if (evt === 'VAR: Analisando...') {
           const varResults = ['VAR: Gol Anulado!', 'VAR: Pênalti Confirmado!', 'VAR: Sem Infração!'];
           const varRes = varResults[Math.floor(Math.random() * varResults.length)];
           setRefereeEvent(evt);
           celebrationTimer.current = 4000;
           resetPositions();
           
           setTimeout(() => {
              setRefereeEvent(varRes);
              if (varRes === 'VAR: Pênalti Confirmado!') {
                  if (Math.random() > 0.5) homeScore++; else awayScore++;
                  setScore({ home: homeScore, away: awayScore });
              }
           }, 2000);
        } else {
           setRefereeEvent(evt);
           celebrationTimer.current = 3000;
           resetPositions();
           if (evt === 'Pênalti!') {
              if (Math.random() > 0.5) homeScore++; else awayScore++;
              setScore({ home: homeScore, away: awayScore });
           }
        }
      }`;

code = code.replace(oldRefLogic, newRefLogic);

fs.writeFileSync('src/components/MatchEngine.tsx', code);
