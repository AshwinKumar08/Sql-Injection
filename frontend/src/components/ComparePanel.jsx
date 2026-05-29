import React from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

export default function ComparePanel() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 select-text">
      {/* Vulnerable Side Panel */}
      <div className="bg-cyber-card border border-cyber-red/30 rounded-xl p-6 relative overflow-hidden cyber-glow-red">
        {/* Glow Top Line */}
        <span className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyber-red to-transparent" />
        
        <div className="flex items-center gap-2 text-cyber-red mb-4">
          <ShieldAlert className="w-5 h-5" />
          <h2 className="font-bold text-base tracking-widest uppercase">❌ Insecure SQL Concatenation</h2>
        </div>

        {/* Login Vulnerable Code Block */}
        <div className="mb-4">
          <div className="text-[10px] uppercase font-mono tracking-widest text-cyber-dim mb-1.5">Login Authenticator</div>
          <pre className="bg-cyber-black border border-cyber-border rounded-lg p-3.5 font-mono text-xs text-cyber-red leading-relaxed overflow-x-auto">
            {`query = "SELECT * FROM users WHERE
  username = '" + username + "'
  AND password = '" + password + "'"`}
          </pre>
        </div>

        {/* Search Vulnerable Code Block */}
        <div className="mb-4">
          <div className="text-[10px] uppercase font-mono tracking-widest text-cyber-dim mb-1.5">Search Engine</div>
          <pre className="bg-cyber-black border border-cyber-border rounded-lg p-3.5 font-mono text-xs text-cyber-red leading-relaxed overflow-x-auto">
            {`query = "SELECT * FROM products
  WHERE name LIKE '%" + search + "%'"`}
          </pre>
        </div>

        {/* Insecure analysis comment */}
        <div className="text-xs font-mono text-cyber-red/80 bg-cyber-red/5 border border-cyber-red/25 rounded-lg p-3.5 leading-relaxed">
          ⚠ SECURITY EXPLANATION:
          The user input variables are pasted directly into the SQL command string. An attacker can close the string quoting early and append nested, stacked or structural SQL clauses which the interpreter will compile and execute with full credentials!
        </div>
      </div>

      {/* Secure Side Panel */}
      <div className="bg-cyber-card border border-cyber-green/30 rounded-xl p-6 relative overflow-hidden cyber-glow-green">
        {/* Glow Top Line */}
        <span className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyber-green to-transparent" />
        
        <div className="flex items-center gap-2 text-cyber-green mb-4">
          <ShieldCheck className="w-5 h-5 animate-pulse" />
          <h2 className="font-bold text-base tracking-widest uppercase">✅ Secure Parameterization</h2>
        </div>

        {/* Login Secure Code Block */}
        <div className="mb-4">
          <div className="text-[10px] uppercase font-mono tracking-widest text-cyber-dim mb-1.5">Parameterized Login</div>
          <pre className="bg-cyber-black border border-cyber-border rounded-lg p-3.5 font-mono text-xs text-cyber-green leading-relaxed overflow-x-auto">
            {`query = "SELECT * FROM users WHERE
  username = ? AND password = ?"
cursor.execute(query, (username, password))`}
          </pre>
        </div>

        {/* Search Secure Code Block */}
        <div className="mb-4">
          <div className="text-[10px] uppercase font-mono tracking-widest text-cyber-dim mb-1.5">Parameterized Search</div>
          <pre className="bg-cyber-black border border-cyber-border rounded-lg p-3.5 font-mono text-xs text-cyber-green leading-relaxed overflow-x-auto">
            {`query = "SELECT * FROM products
  WHERE name LIKE ?"
cursor.execute(query, ('%' + search + '%',))`}
          </pre>
        </div>

        {/* Secure analysis comment */}
        <div className="text-xs font-mono text-cyber-green/80 bg-cyber-green/5 border border-cyber-green/25 rounded-lg p-3.5 leading-relaxed">
          ✅ PROTECTION EXPLANATION:
          By using placeholder characters (like ?) and separate tuples, the SQL engine compiles the execution query layout FIRST. The user data is then treated purely as parameter values rather than instruction blocks, neutralising injection payloads entirely.
        </div>
      </div>
    </div>
  );
}
