const fs = require('fs');
let code = fs.readFileSync('src/components/FinanceView.tsx', 'utf8');

const duplicateRegex = /Estádio no Nível Máximo \(60\.000\)!<\/div>\s*\)\}\s*<\/div>\s*<div className="mb-4 text-sm">Nível: \{currentLvl\} \/ 5<\/div>[\s\S]*?Estádio no Nível Máximo!<\/div>\s*\)\}\s*<\/div>/;

const replacement = `Estádio no Nível Máximo (60.000)!</div>
           )}
        </div>`;
code = code.replace(duplicateRegex, replacement);
fs.writeFileSync('src/components/FinanceView.tsx', code);
