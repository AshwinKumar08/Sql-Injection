import React from 'react';
import ComparePanel from '../components/ComparePanel.jsx';
import { Columns } from 'lucide-react';

export default function Compare() {
  const comparisonRows = [
    { feature: 'User Input Handling', vuln: 'Directly in query string', secure: 'Parameterized (?, placeholder)', isSafe: false },
    { feature: 'Login Bypass Possible', vuln: 'Yes (via comments, or blocks)', secure: 'No (escaped input)', isSafe: false },
    { feature: 'UNION Attack Possible', vuln: 'Yes', secure: 'No', isSafe: false },
    { feature: 'Data Exposure Risk', vuln: 'High / Critical', secure: 'None (Data treated as string)', isSafe: true },
    { feature: 'Drop Table Attack', vuln: 'Possible (via stacked queries)', secure: 'Prevented (Syntax validation fails)', isSafe: true },
    { feature: 'Blind Injection', vuln: 'Possible', secure: 'Prevented', isSafe: true }
  ];

  return (
    <div className="space-y-8 select-none">
      {/* Header Title */}
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold uppercase tracking-wider text-cyber-title flex items-center gap-3">
          <Columns className="text-cyber-blue w-8 h-8" />
          Vulnerable vs <span className="text-cyber-blue">Secure SQL</span>
        </h1>
        <p className="text-cyber-dim text-sm text-justify leading-relaxed">
          Compare the key structural differences between vulnerable text concatenation techniques and secure parameterized queries. Understand why SQL injection succeeds and how simple statement binding stops it.
        </p>
      </div>

      {/* Side-by-Side Compare Blocks */}
      <ComparePanel />

      {/* Comparison Reference Table */}
      <div className="space-y-4">
        <h3 className="font-mono text-xs uppercase tracking-widest text-cyber-dim">
          Features Comparison Matrix
        </h3>
        <div className="bg-cyber-card border border-cyber-border rounded-xl overflow-hidden shadow-[0_8px_25px_var(--accent-glow)] select-text">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-cyber-header border-b border-cyber-border/85">
                <tr className="font-mono text-[10px] text-cyber-dim tracking-wider uppercase">
                  <th className="py-4 px-6">Vulnerability Aspect</th>
                  <th className="py-4 px-6 text-cyber-red">Concatenation (Vulnerable)</th>
                  <th className="py-4 px-6 text-cyber-green">Parameterization (Secure)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyber-border/30">
                {comparisonRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-cyber-blue/5 transition-colors">
                    <td className="py-4 px-6 font-semibold text-cyber-title tracking-wide">{row.feature}</td>
                    <td className="py-4 px-6 font-mono text-xs text-cyber-red">{row.vuln}</td>
                    <td className="py-4 px-6 font-mono text-xs text-cyber-green">{row.secure}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
