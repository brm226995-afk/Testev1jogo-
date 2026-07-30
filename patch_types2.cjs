const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');

const regex = /activeSponsor\?: string;/;
const replacement = `activeSponsor?: string;
  isDirector?: boolean;
  president?: { name: string, age: number, salary: number, termMonths: number };`;

if (code.match(regex)) {
   code = code.replace(regex, replacement);
   fs.writeFileSync('src/types.ts', code);
   console.log("types patched again");
}
