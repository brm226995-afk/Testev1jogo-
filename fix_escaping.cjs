const fs = require('fs');

function fixFile(file) {
  let code = fs.readFileSync(file, 'utf8');
  code = code.replace(/\\`/g, "\`").replace(/\\\$/g, "$");
  fs.writeFileSync(file, code);
}

fixFile('src/components/StatisticsView.tsx');
fixFile('src/components/NewspaperView.tsx');
fixFile('src/App.tsx');
