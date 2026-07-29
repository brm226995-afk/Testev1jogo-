const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /\{\/\* Bottom Navigation \*\/\}[\s\S]*?<\/div>\s*<\/div>\s*\)\;\s*\}/;

const newNav = `{/* Bottom Navigation */}
      <div className="bg-slate-950/90 text-white flex justify-around items-center px-4 py-4 pb-8 relative z-30 border-t border-slate-800 backdrop-blur-xl">
        <div className="flex w-full justify-between max-w-md mx-auto">
          <button onClick={() => setActiveTab('MESSAGES')} className={\`relative p-3 rounded-2xl flex items-center justify-center transition-all \${activeTab === 'MESSAGES' ? 'bg-blue-600/20 text-blue-400' : 'text-slate-500 hover:text-slate-300'}\`}>
            <Mail size={24} strokeWidth={2} />
            {unreadMessagesCount > 0 && (
              <span className="absolute top-2 right-2 bg-rose-500 w-3 h-3 rounded-full border-2 border-slate-950"></span>
            )}
          </button>
          <button onClick={() => setActiveTab('TRANSFERS')} className={\`p-3 rounded-2xl flex items-center justify-center transition-all \${activeTab === 'TRANSFERS' ? 'bg-blue-600/20 text-blue-400' : 'text-slate-500 hover:text-slate-300'}\`}>
            <ArrowRightLeft size={24} strokeWidth={2} />
          </button>
          <button onClick={() => setActiveTab('DASHBOARD')} className={\`p-3 rounded-2xl flex items-center justify-center transition-all \${activeTab === 'DASHBOARD' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 scale-110' : 'text-slate-500 hover:text-slate-300'}\`}>
            <Home size={28} fill={activeTab === 'DASHBOARD' ? "currentColor" : "none"} strokeWidth={activeTab === 'DASHBOARD' ? 0 : 2} />
          </button>
          <button onClick={() => setActiveTab('SQUAD')} className={\`p-3 rounded-2xl flex items-center justify-center transition-all \${activeTab === 'SQUAD' ? 'bg-blue-600/20 text-blue-400' : 'text-slate-500 hover:text-slate-300'}\`}>
            <Users size={24} strokeWidth={2} />
          </button>
          <button onClick={() => setShowMenu(true)} className="p-3 rounded-2xl flex items-center justify-center transition-all text-slate-500 hover:text-slate-300">
            <Menu size={24} strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}`;

code = code.replace(regex, newNav);
fs.writeFileSync('src/App.tsx', code);
