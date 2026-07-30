const fs = require('fs');
let code = fs.readFileSync('src/components/FinanceView.tsx', 'utf8');

const importRegex = /import React from 'react';/;
if (code.match(importRegex)) {
   code = code.replace(importRegex, "import React, { useState, useEffect } from 'react';");
} else if (code.match(/import \{/)) {
   code = code.replace(/import \{/, "import { useState, useEffect, ");
}

const functionStartRegex = /export const FinanceView = \(\{ gameState, setGameState, squadWage \}: \{.*\}\) => \{/;
const newFunctionStart = `export const FinanceView = ({ gameState, setGameState, squadWage }: { gameState: GameState, setGameState: any, squadWage: number }) => {
  const [tempStadiumName, setTempStadiumName] = useState(gameState.stadiumName ?? 'Arena Principal');
  
  useEffect(() => {
    if (gameState.stadiumName !== undefined) {
      setTempStadiumName(gameState.stadiumName);
    }
  }, [gameState.stadiumName]);
`;

code = code.replace(functionStartRegex, newFunctionStart);

const inputRegex = /<input type="text" value=\{gameState\.stadiumName \?\? 'Arena Principal'\} onChange=\{\(e\) => setGameState\(\{\.\.\.gameState, stadiumName: e\.target\.value\}\)\} className="w-full bg-slate-700 border border-slate-600 rounded p-2 text-sm text-white" \/>/;
const newInput = `<input type="text" value={tempStadiumName} onChange={(e) => setTempStadiumName(e.target.value)} onBlur={() => setGameState({...gameState, stadiumName: tempStadiumName})} className="w-full bg-slate-700 border border-slate-600 rounded p-2 text-sm text-white" />`;

code = code.replace(inputRegex, newInput);

fs.writeFileSync('src/components/FinanceView.tsx', code);
