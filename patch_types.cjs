const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');

if (!code.includes('trainedThisMatch?: boolean;')) {
  code = code.replace(
    "nationality?: string;",
    "nationality?: string;\n  trainedThisMatch?: boolean;"
  );
  fs.writeFileSync('src/types.ts', code);
}
