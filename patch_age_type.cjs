const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');

if (!code.includes('age: number;')) {
  code = code.replace(
    "id: string;",
    "id: string;\n  age: number;"
  );
  fs.writeFileSync('src/types.ts', code);
}
