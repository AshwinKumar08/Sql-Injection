import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Play, RotateCcw, ArrowRight, AlertOctagon, Trash2 } from 'lucide-react';

export default function DropTable() {
  const [inputValue, setInputValue] = useState('');
  const [outputContent, setOutputContent] = useState('');
  const [outputClass, setOutputClass] = useState('text-cyber-red');

  const chips = [
    "'; DROP TABLE users; --",
    "'; DROP TABLE products; --",
    "'; DELETE FROM users; --"
  ];

  const handleChipClick = (val) => {
    setInputValue(val);
  };

  const handleSimulate = () => {
    if (!inputValue) {
      setOutputClass('text-cyber-red border-cyber-red/30 bg-cyber-red/5');
      setOutputContent('[ERROR] Please enter a value.');
      return;
    }

    if (inputValue.toUpperCase().includes('DROP') || inputValue.toUpperCase().includes('DELETE')) {
      const table = inputValue.includes('products') ? 'products' : inputValue.includes('DELETE') ? 'users (all rows)' : 'users';
      const cmd = inputValue.toUpperCase().includes('DELETE') ? 'DELETE FROM' : 'DROP TABLE';
      
      setOutputClass('text-cyber-red border-cyber-red/30 bg-cyber-red/5');
      setOutputContent(`[QUERY EXECUTED]
SELECT * FROM users WHERE username='${inputValue}'

[SIMULATION] 💣 DESTRUCTIVE INTERRUPT SIGNAL INJECTED!

${cmd === 'DROP TABLE' ? `> DROP TABLE ${table}
> Checking database catalog permissions... OK
> Dropping schema locks on reference targets...
> Purging table files and indexes from storage...
> [SUCCESS] ⚠ TABLE '${table}' HAS BEEN PERMANENTLY DESTROYED!` :
`> DELETE FROM ${table}
> Resolving rows...
> Deleting record index 1: admin
> Deleting record index 2: alice
> Deleting record index 3: bob
> Deleting record index 4: john
> [SUCCESS] ⚠ ALL RECORDS PURGED FROM '${table}'!`
}

[IMPACT] Fatal data loss! Unless backups exist, this action causes total database server down-time.
[SEVERITY] 🔴 CRITICAL RED ALERT — data destroyed entirely.`);
    } else {
      setOutputClass('text-cyber-dim border-cyber-border/40 bg-cyber-input/40');
      setOutputContent(`[QUERY EXECUTED]
SELECT * FROM users WHERE username='${inputValue}'

[RESULT] Normal SELECT check processed. No query stacking (semicolon + commands) detected.
No table drop query patterns recognized.
Try clicking one of the destructive chips above to execute a simulated tables drop!`);
    }
  };

  const handleClear = () => {
    setInputValue('');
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
          Drop Table <span className="text-cyber-red">Attack</span>
        </h1>
        <p className="text-cyber-text text-sm text-justify leading-relaxed font-medium">
          The ultimate destructive attack structure. By appending stacked command statements using semicolons, attackers terminate the original query block and execute system-altering commands like dropping tables or purging user lists.
        </p>
      </div>

      {/* Destructive Warning Box */}
      <div className="flex gap-4 bg-[#ff3a3a]/10 border border-cyber-red/30 rounded-xl p-5 select-none items-start">
        <AlertOctagon className="w-6 h-6 text-cyber-red shrink-0 mt-0.5 animate-bounce" />
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-cyber-red uppercase tracking-wide">
            WARNING: DESTRUCTIVE ACTION SIMULATOR
          </h4>
          <p className="text-xs text-cyber-red/80 leading-relaxed font-mono">
            Stacked query attacks can permanently corrupt live databases. In our educational client environment, this attack is harmlessly simulated to illustrate severe threat scenarios.
          </p>
        </div>
      </div>

      {/* How it Works Explainer */}
      <div className="bg-cyber-card border border-[#ff3a3a]/20 rounded-xl p-6 relative overflow-hidden space-y-4">
        <span className="absolute top-0 left-0 right-0 h-[3px] bg-[#ff3a3a]" />
        <h3 className="font-sans font-bold text-base text-cyber-title tracking-widest uppercase">
          Stacked Query Architecture Breakdown
        </h3>
        
        <div className="space-y-3 font-mono text-xs leading-relaxed text-cyber-text">
          <div className="flex flex-col p-3 bg-cyber-black/70 border border-cyber-border/40 rounded-lg">
            <span className="text-cyber-text font-bold mb-1">Normal Query:</span>
            <span className="text-cyber-blue-light break-all">SELECT * FROM users WHERE username='<span className="text-cyber-title">john</span>'</span>
          </div>

          <div className="flex flex-col p-3 bg-[#ff3a3a]/10 border border-[#ff3a3a]/35 rounded-lg">
            <span className="text-cyber-red font-bold mb-1">Stacked Input:</span>
            <span className="text-cyber-red/80 font-bold break-all">'; DROP TABLE users; --</span>
          </div>

          <div className="flex flex-col p-3 bg-cyber-black/70 border border-cyber-border/40 rounded-lg">
            <span className="text-cyber-text font-bold mb-1">Resulting Double Queries Block:</span>
            <span className="text-cyber-blue-light break-all">
              SELECT * FROM users WHERE username=''; <br />
              <span className="text-cyber-red font-bold">DROP TABLE users;</span> --'
            </span>
          </div>

          <div className="flex flex-col p-3 bg-cyber-red/5 border border-cyber-red/25 rounded-lg">
            <span className="text-cyber-red font-bold mb-1">Outcome:</span>
            <span className="text-cyber-red/80 font-bold">The database completes the first SELECT statement, and immediately compiles and executes the subsequent DROP TABLE directive, obliterating all user schemas.</span>
          </div>
        </div>

        <p className="text-sm text-cyber-text text-justify leading-relaxed pt-2">
          Query stacking occurs when you terminate a statement using a semicolon <code className="text-cyber-red font-mono font-bold bg-cyber-input px-1.5 py-0.5 rounded border border-cyber-border/40">;</code> and concatenate a whole new SQL command right after. Modern enterprise database drivers typically prevent stacked queries out-of-the-box, but legacy configurations remain vulnerable.
        </p>
      </div>

      {/* Simulator Sandbox */}
      <div className="bg-cyber-card border border-cyber-red/25 rounded-xl p-6 relative overflow-hidden space-y-6">
        <span className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#ff3a3a] to-transparent" />
        
        <div className="space-y-1">
          <h3 className="font-sans font-bold text-base text-cyber-title tracking-widest uppercase">
            Simulate stacked commands
          </h3>
          <p className="text-sm text-cyber-text text-justify">
            Submit a stacked input below to witness table drops inside the mock system structure.
          </p>
        </div>

        {/* Chips Selector */}
        <div className="space-y-2">
          <span className="text-[10px] font-mono font-bold text-cyber-red uppercase tracking-wider block">
            💣 Load DESTRUCTIVE payloads:
          </span>
          <div className="flex flex-wrap gap-2">
            {chips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleChipClick(chip)}
                className="bg-cyber-input hover:bg-[#ff3a3a]/10 border border-cyber-border hover:border-[#ff3a3a]/50 text-xs font-mono text-cyber-red/80 px-3.5 py-1.5 rounded-full transition-all cursor-pointer hover:shadow-sm"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form Fields */}
        <div className="space-y-4 font-mono">
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-cyber-red tracking-wider block uppercase">
              Command stack username &gt;
            </label>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Try inserting: '; DROP TABLE users; --"
              className="w-full bg-cyber-input border border-cyber-red/30 rounded-lg px-4 py-2.5 text-sm text-cyber-text placeholder-cyber-dim/60 focus:outline-none focus:border-[#ff3a3a] focus:ring-2 focus:ring-[#ff3a3a]/25 transition-all tracking-wider"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSimulate}
              className="flex items-center gap-2 bg-[#ff3a3a] hover:bg-[#ff6060] text-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_15px_rgba(255,58,58,0.25)]"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Simulate Attack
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
