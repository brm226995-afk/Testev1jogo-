const fs = require('fs');
let code = fs.readFileSync('src/data.ts', 'utf8');

const oldGen = `export const generatePlayer = (ratingBase: number = 50, position?: Position): FootballPlayer => {
  const isGK = position === 'GK' || (!position && Math.random() < 0.1);
  const pos: Position = isGK ? 'GK' : position || (['DEF', 'MID', 'ATK'][Math.floor(Math.random() * 3)] as Position);
  
  const rating = Math.min(99, Math.max(1, Math.floor(ratingBase + (Math.random() * 10 - 5))));
  
  return {
    id: Math.random().toString(36).substr(2, 9),
    name: getRandomName(),
    position: pos,
    rating,
    value: rating * 1000,
    wage: rating * 10,
    trainedThisMatch: false
  };
};`;

const newGen = `export const generatePlayer = (ratingBase: number = 50, position?: Position, ageBase: number = 18): FootballPlayer => {
  const isGK = position === 'GK' || (!position && Math.random() < 0.1);
  const pos: Position = isGK ? 'GK' : position || (['DEF', 'MID', 'ATK'][Math.floor(Math.random() * 3)] as Position);
  
  const rating = Math.min(99, Math.max(1, Math.floor(ratingBase + (Math.random() * 10 - 5))));
  const age = Math.floor(ageBase + Math.random() * 12); // random age 18-30 usually
  
  return {
    id: Math.random().toString(36).substr(2, 9),
    name: getRandomName(),
    age,
    position: pos,
    rating,
    value: rating * 1000,
    wage: rating * 10,
    trainedThisMatch: false
  };
};`;

if (!code.includes('age,')) {
  code = code.replace(oldGen, newGen);
  fs.writeFileSync('src/data.ts', code);
}
