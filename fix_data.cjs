const fs = require('fs');
let code = fs.readFileSync('src/data.ts', 'utf8');

const regex = /export const generatePlayer = \(ratingBase: number = 50, position\?: Position\): FootballPlayer => {([\s\S]*?)return {([\s\S]*?)};\n};/;

const newFunc = `export const generatePlayer = (ratingBase: number = 50, position?: Position, ageBase: number = 20): FootballPlayer => {
  const pos = position || (['GK', 'DEF', 'MID', 'ATK'] as Position[])[Math.floor(Math.random() * 4)];
  const rating = Math.max(1, Math.min(99, Math.floor(ratingBase + (Math.random() * 20 - 10))));
  const value = Math.floor(Math.pow(rating, 2.5) * 10);
  const wage = Math.floor(value * 0.05);
  const age = Math.floor(ageBase + Math.random() * 10);

  return {
    id: Math.random().toString(36).substring(2, 9),
    name: \`\${firstNames[Math.floor(Math.random() * firstNames.length)]} \${lastNames[Math.floor(Math.random() * lastNames.length)]}\`,
    position: pos,
    rating,
    age,
    value,
    wage,
    trainedThisMatch: false
  };
};`;

code = code.replace(regex, newFunc);
fs.writeFileSync('src/data.ts', code);
