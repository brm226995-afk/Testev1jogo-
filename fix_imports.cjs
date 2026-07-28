const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

if (!code.includes('MessageSquare')) {
  code = code.replace(
    "import { Trophy, Users, DollarSign, ArrowRightLeft, Play, Menu, Volume2, VolumeX, Coins, Banknote, Save, Search, Calendar, Target, ThumbsDown, Smile, MapPin, Home, Mail, Edit2 } from 'lucide-react';",
    "import { MessageSquare, Briefcase, Trophy, Users, DollarSign, ArrowRightLeft, Play, Menu, Volume2, VolumeX, Coins, Banknote, Save, Search, Calendar, Target, ThumbsDown, Smile, MapPin, Home, Mail, Edit2 } from 'lucide-react';"
  );
  fs.writeFileSync('src/App.tsx', code);
}
