const fs = require('fs');
let code = fs.readFileSync('src/components/TransferView.tsx', 'utf8');

code = code.replace("import { generatePlayer } from '../data';", "import { generatePlayer, generateMarket } from '../data';");
code = code.replace("require('../data').generateMarket()", "generateMarket()");

fs.writeFileSync('src/components/TransferView.tsx', code);
