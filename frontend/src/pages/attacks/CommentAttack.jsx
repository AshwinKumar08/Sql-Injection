import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Play, RotateCcw } from 'lucide-react';

export default function CommentAttack() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [outputContent, setOutputContent] = useState('');
  const [outputClass, setOutputClass] = useState('text-cyber-blue-light');

  const chips = [
    "admin' #",
    "admin' --",
    "admin'/*",
    "alice' #"
  ];

  const handleChipClick = (val) => {
    setUsername(val);
    setPassword('ignored_pass');
  };

  const handleSimulate = () => {
    if (!username) {
      setOutputClass('text-cyber-red border-cyber-red/30 bg-cyber-red/5');
      setOutputContent('[ERROR] Please enter a username.');
      return;
    }

    if (username.includes('#') || username.includes('--') || username.includes('/*')) {
      const user = username.replace(/'/g, '').replace(/#.*/, '').replace(/--.*/, '').replace(/\/\*.*/, '').trim();
      
      setOutputClass('text-cyber-green border-cyber-green/30 bg-cyber-green/5');
      setOutputContent(`[QUERY EXECUTED]
SELECT * FROM users WHERE username='${username}' AND password='${password || 'ignored'}'

[COMMENT SEGMENTS ANALYSIS]
- original parameter line:  AND password='${password || 'ignored'}'
- active comment symbol:   ${username.includes('#') ? '# (MySQL Hash comment)' : username.includes('--') ? '-- (SQL Standard comment)' : '/* (Multi-line comment block)'}
- resolved query string:   SELECT * FROM users WHERE username='${user}' <span style="text-decoration: line-through; opacity: 0.6;">[rest of query is comments]</span>

[RESULT] ✅ LOGIN SUCCESSFUL as '${user}'!
  Target Account: ${user}
  Password Check: SKIPPED (Successfully truncated by comments)
  Access Code:    GRANTED (Token generated)

[REASON] Everything after the active comment delimiter is truncated at database compilation time. 
         This treats the trailing password validation code as inert commentary text.
[SEVERITY] ⚠ CRITICAL — direct credential validation bypass.`);
    } else {
      setOutputClass('text-cyber-red border-cyber-red/30 bg-cyber-red/5');
      setOutputContent(`[QUERY EXECUTED]
SELECT * FROM users WHERE username='${username}' AND password='${password}'

[RESULT] ❌ Login failed — invalid username or password mismatch.
No inline comments detected in username input.
Try loading one of the comment payload chips above to inspect the truncation!`);
    }
  };

  const handleClear = () => {
    setUsername('');
    setPassword('');
    setOutputContent('');
  };

  return (
    <div className="space-y-8 select-none w-full">
      {/* Back Link */}
      <Link to="/instructions" className="inline-flex items-center gap-2 text-xs font-mono text-cyber-dim hover:text-cyber-blue transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" />
        back to instructions dashboard
      </Link>

      {/* Header Info */}
      <div className="flex flex-col gap-2 border-b border-cyber-border/40 pb-6 w-full">
        <h1 className="text-3xl font-extrabold text-cyber-title tracking-wide uppercase">
          Comment <span className="text-cyber-blue">Attack</span>
        </h1>
        <p className="text-cyber-text text-sm text-justify leading-relaxed font-medium">
          Manipulating SQL compiling processes by injecting inline comment blocks. Attackers truncate the rest of a query sequence to strip password matching conditions or role-based filtering rules.
        </p>
      </div>

      {/* SQL Comment Types Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-cyber-card border border-cyber-border/70 rounded-xl p-5 hover:border-[#1a6aff]/30 transition-all space-y-2">
          <h4 className="text-xs font-mono font-bold text-cyber-blue uppercase tracking-wider">
            -- (double dash)
          </h4>
          <p className="text-[11px] text-cyber-text leading-relaxed">
            Standard SQL comment syntax supported by almost all databases (MySQL, SQLite, SQL Server, Oracle, PostgreSQL). Requires a trailing space.
          </p>
        </div>

        <div className="bg-cyber-card border border-cyber-border/70 rounded-xl p-5 hover:border-[#1a6aff]/30 transition-all space-y-2">
          <h4 className="text-xs font-mono font-bold text-cyber-blue uppercase tracking-wider">
            # (hash / pound)
          </h4>
          <p className="text-[11px] text-cyber-text leading-relaxed">
            MySQL-specific comment syntax. Very popular in web application environments that interface with MySQL or MariaDB backends.
          </p>
        </div>

        <div className="bg-cyber-card border border-cyber-border/70 rounded-xl p-5 hover:border-[#1a6aff]/30 transition-all space-y-2">
          <h4 className="text-xs font-mono font-bold text-cyber-blue uppercase tracking-wider">
            /* */ (block comment)
          </h4>
          <p className="text-[11px] text-cyber-text leading-relaxed">
            Standard multi-line comment block. Allows attackers to inject comments inline without needing a line break. Highly effective in query bypasses.
          </p>
        </div>
      </div>

      {/* How it Works Explainer */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 relative overflow-hidden space-y-4">
        <span className="absolute top-0 left-0 right-0 h-[3px] bg-cyber-blue" />
        <h3 className="font-sans font-bold text-base text-cyber-title tracking-widest uppercase">
          Trimming Queries using Comments
        </h3>
        
        <div className="space-y-3 font-mono text-xs leading-relaxed text-cyber-text">
          <div className="flex flex-col p-3 bg-cyber-black/70 border border-cyber-border/40 rounded-lg">
            <span className="text-cyber-text font-bold mb-1">Original Select Condition:</span>
            <span className="text-cyber-blue-light break-all">SELECT * FROM users WHERE username='admin' AND password='<span className="text-cyber-title">pass</span>'</span>
          </div>

          <div className="flex flex-col p-3 bg-cyber-red/5 border border-cyber-red/25 rounded-lg">
            <span className="text-cyber-red font-bold mb-1">Injected Username:</span>
            <span className="text-cyber-red/80 font-bold break-all">admin' #</span>
          </div>

          <div className="flex flex-col p-3 bg-cyber-black/70 border border-cyber-border/40 rounded-lg">
            <span className="text-cyber-text font-bold mb-1">Truncated Executed Query:</span>
            <span className="text-cyber-blue-light break-all">
              SELECT * FROM users WHERE username='admin' <span className="text-cyber-dim font-bold"># ' AND password='pass'</span>
            </span>
          </div>

          <div className="flex flex-col p-3 bg-cyber-green/5 border border-cyber-green/25 rounded-lg">
            <span className="text-cyber-green font-bold mb-1">Result:</span>
            <span className="text-cyber-green font-bold">The database compiler completely skips compiling password verification. Login resolves successfully!</span>
          </div>
        </div>
      </div>

      {/* Simulator Sandbox */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 relative overflow-hidden space-y-6">
        <span className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyber-blue to-transparent" />
        
        <div className="space-y-1">
          <h3 className="font-sans font-bold text-base text-cyber-title tracking-widest uppercase">
            Simulate Comment Truncation
          </h3>
          <p className="text-sm text-cyber-text text-justify">
            Submit credentials below to observe how different comment symbols negate password matching rules.
          </p>
        </div>

        {/* Chips Selector */}
        <div className="space-y-2">
          <span className="text-[10px] font-mono font-bold text-cyber-dim uppercase tracking-wider block">
            Click to load quick payloads:
          </span>
          <div className="flex flex-wrap gap-2">
            {chips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleChipClick(chip)}
                className="bg-cyber-input hover:bg-cyber-blue/15 border border-cyber-border hover:border-cyber-blue/50 text-xs font-mono text-cyber-blue-light px-3.5 py-1.5 rounded-full transition-all cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form Fields */}
        <div className="space-y-4 font-mono">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-cyber-blue tracking-wider block uppercase">
                Username with Comment &gt;
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Try: admin' #"
                className="w-full bg-cyber-input border border-cyber-border rounded-lg px-4 py-2.5 text-sm text-cyber-text placeholder-cyber-dim/60 focus:outline-none focus:border-cyber-blue focus:ring-2 focus:ring-cyber-blue/20 transition-all tracking-wider"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-cyber-blue tracking-wider block uppercase">
                Ignored password &gt;
              </label>
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (will be commented out)"
                className="w-full bg-cyber-input border border-cyber-border rounded-lg px-4 py-2.5 text-sm text-cyber-text placeholder-cyber-dim/60 focus:outline-none focus:border-cyber-blue focus:ring-2 focus:ring-cyber-blue/20 transition-all tracking-wider"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSimulate}
              className="flex items-center gap-2 bg-cyber-blue hover:bg-cyber-blue-light text-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_15px_var(--accent-glow)]"
            >
              <Play className="w-3.5 h-3.5" />
              Run Simulation
            </button>
            <button
              onClick={handleClear}
              className="flex items-center gap-2 bg-transparent hover:bg-cyber-border/30 border border-cyber-border text-cyber-text hover:text-cyber-text px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear
            </button>
          </div>

          {/* Console Output */}
          {outputContent && (
            <div className="mt-4 border-t border-cyber-border/40 pt-4 animate-fade-in">
              <span className="text-[9px] text-cyber-text uppercase tracking-widest block mb-2 select-none">
                SIMULATION OUTPUT BUFFER
              </span>
              <pre className={`w-full overflow-x-auto border rounded-lg p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap ${outputClass}`}>
                {outputContent}
              </pre>
            </div>
          )}
        </div>
      </div>


    </div>
  );
}
