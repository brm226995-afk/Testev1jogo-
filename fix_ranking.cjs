const fs = require('fs');
let code = fs.readFileSync('src/components/RankingsView.tsx', 'utf8');

code = code.replace(/\\`/g, "\`").replace(/\\\$/g, "$");

fs.writeFileSync('src/components/RankingsView.tsx', code);
