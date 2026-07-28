const fs = require('fs');
let code = fs.readFileSync('src/components/MatchEngine.tsx', 'utf8');

if (!code.includes('refereeEvent')) {
  code = code.replace(
    "const [goalCelebration, setGoalCelebration] = useState<'HOME' | 'AWAY' | null>(null);",
    "const [goalCelebration, setGoalCelebration] = useState<'HOME' | 'AWAY' | null>(null);\n  const [refereeEvent, setRefereeEvent] = useState<string | null>(null);"
  );

  code = code.replace(
    "if (celebrationTimer.current > 0) {",
    "if (Math.random() < 0.001 && celebrationTimer.current <= 0 && matchTime > 5 && matchTime < matchMinutes - 5) {\n        const events = ['Falta Perigosa!', 'Impedimento!', 'Pênalti!'];\n        const evt = events[Math.floor(Math.random() * events.length)];\n        setRefereeEvent(evt);\n        celebrationTimer.current = 3000;\n        resetPositions();\n        if (evt === 'Pênalti!') {\n           if (Math.random() > 0.5) homeScore++; else awayScore++;\n           setScore({ home: homeScore, away: awayScore });\n        }\n      }\n\n      if (celebrationTimer.current > 0) {"
  );

  code = code.replace(
    "setGoalCelebration(null);",
    "setGoalCelebration(null);\n          setRefereeEvent(null);"
  );

  code = code.replace(
    "{goalCelebration && (",
    "{refereeEvent && (\n          <div className=\"absolute inset-0 flex items-center justify-center bg-black/60 z-30 pointer-events-none\">\n            <div className=\"text-center animate-pulse\">\n              <div className=\"text-5xl md:text-7xl font-black text-white drop-shadow-[0_5px_5px_rgba(0,0,0,0.8)] tracking-widest\" style={{ fontFamily: 'monospace' }}>\n                {refereeEvent}\n              </div>\n              <div className=\"text-xl md:text-2xl font-bold mt-4 uppercase text-yellow-400\">\n                Decisão do Árbitro\n              </div>\n            </div>\n          </div>\n        )}\n\n        {goalCelebration && ("
  );

  fs.writeFileSync('src/components/MatchEngine.tsx', code);
}
