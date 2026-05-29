import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Terminal } from 'lucide-react';

// Custom lightweight syntax highlighter for controlled educational snippets
function highlightCode(code, lang) {
  if (!code) return '';
  
  // Escape HTML tags to prevent XSS and rendering issues
  let escaped = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  if (lang === 'Python') {
    const comments = [];
    const strings = [];

    // 1. Extract strings first (so we don't treat # inside strings as comments)
    escaped = escaped.replace(/(f?".*?"|f?'.*?'|f?""""""|f?''''')/g, (match) => {
      const placeholder = `___PYSTRING_${strings.length}___`;
      strings.push(match);
      return placeholder;
    });

    // 2. Extract comments starting with #
    escaped = escaped.replace(/(#[^\n]*)/g, (match) => {
      const placeholder = `___PYCOMMENT_${comments.length}___`;
      comments.push(match);
      return placeholder;
    });

    // 3. Highlight variables and common elements
    const vars = ['username', 'password', 'query'];
    vars.forEach(v => {
      const regex = new RegExp(`\\b(${v})\\b`, 'g');
      escaped = escaped.replace(regex, '<span class="text-code-variable font-semibold">$1</span>');
    });

    // 4. Highlight functions, methods, builtins
    escaped = escaped.replace(/\b(request\.form|db\.execute)\b/g, '<span class="text-code-function font-semibold">$1</span>');

    // 5. Restore comments with highlighting
    comments.forEach((commentText, index) => {
      const highlighted = `<span class="text-code-comment italic">${commentText}</span>`;
      escaped = escaped.replace(`___PYCOMMENT_${index}___`, highlighted);
    });

    // 6. Restore strings with highlighting
    strings.forEach((stringValue, index) => {
      let inner = stringValue;
      if (stringValue.startsWith('f')) {
        inner = stringValue.replace(/(\{.*?\})/g, '<span class="text-cyber-title font-mono font-normal">$1</span>');
      }
      const highlighted = `<span class="text-code-py-string">${inner}</span>`;
      escaped = escaped.replace(`___PYSTRING_${index}___`, highlighted);
    });
    
    return escaped;
  }

  if (lang === 'SQL') {
    // 1. Strings enclosed in single quotes
    escaped = escaped.replace(/('.*?')/g, '<span class="text-code-string font-semibold">$1</span>');

    // 2. Keywords
    const sqlKeywords = ['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'UNION'];
    sqlKeywords.forEach(kw => {
      const regex = new RegExp(`\\b(${kw})\\b`, 'g');
      escaped = escaped.replace(regex, '<span class="text-code-keyword font-bold">$1</span>');
    });

    // 3. Comments starting with -- or /* ... */
    escaped = escaped.replace(/(--[^\n]*)/g, '<span class="text-code-comment italic">$1</span>');

    return escaped;
  }

  return escaped;
}

// Reusable educational Code Box snippet component
function CodeBox({ lang, code }) {
  return (
    <div className="bg-cyber-pre border border-cyber-border/70 rounded-2xl overflow-hidden font-mono text-xs select-text my-3 shadow-md relative">
      <div className="px-4 pt-3 pb-1 flex items-center justify-between text-cyber-dim select-none border-b border-cyber-border/30">
        <div className="flex items-center gap-1.5 pb-1">
          <span className="text-xs text-cyber-dim/80">&lt;/&gt;</span>
          <span className="text-xs font-semibold text-cyber-dim tracking-wide">{lang}</span>
        </div>
      </div>
      <div 
        className="px-5 pb-5 pt-3 overflow-x-auto whitespace-pre leading-relaxed font-mono text-sm text-cyber-text"
        dangerouslySetInnerHTML={{ __html: highlightCode(code, lang) }}
      />
    </div>
  );
}

export default function ClassicInjection() {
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
          Classic SQL <span className="text-cyber-blue">Injection</span>
        </h1>
        <p className="text-cyber-text text-sm text-justify w-full leading-relaxed font-medium">
          The most elementary and prevalent form of SQL Injection. Attackers inject SQL logic into standard query filters to bypass filter clauses and retrieve unauthorized records.
        </p>
      </div>

      {/* How it Works Explainer (With Premium Circling Animated Border) */}
      <div className="cyber-animated-border-frame shadow-2xl">
        <div className="cyber-animated-border-beam" />
        <div className="bg-cyber-card relative z-10 rounded-[11px] p-6 space-y-6">
          <h3 className="font-sans font-bold text-base text-cyber-title tracking-widest uppercase flex items-center gap-2">
            <Terminal className="w-4.5 h-4.5 text-cyber-blue" />
            Interactive Query Architecture Breakdown
          </h3>
          
          <p className="text-sm text-cyber-text text-justify leading-relaxed">
            Classic SQL Injection is the traditional form of SQL injection where an attacker inserts malicious SQL code into user input so the application executes unintended database queries. It usually happens when input is directly concatenated into SQL strings without validation or parameterized queries.
          </p>

          {/* Vulnerable Section */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold font-mono text-cyber-dim uppercase tracking-wider">
              Example of a vulnerable login system:
            </h4>
            <CodeBox 
              lang="Python" 
              code={`# Vulnerable code
username = request.form["username"]
password = request.form["password"]

query = f"SELECT * FROM users WHERE username='{username}' AND password='{password}'"`} 
            />
          </div>

          {/* Scenario Input Output */}
          <div className="space-y-4 pt-4 border-t border-cyber-border/40">
            <p className="text-sm text-cyber-text font-sans font-semibold">Suppose a user enters:</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-xs font-bold font-mono text-cyber-dim block">Username:</span>
                <CodeBox lang="SQL" code="admin" />
              </div>
              
              <div className="space-y-1">
                <span className="text-xs font-bold font-mono text-cyber-red block">Password:</span>
                <CodeBox lang="SQL" code="' OR '1'='1" />
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold font-mono text-cyber-dim block">The final SQL query becomes:</span>
              <CodeBox 
                lang="SQL" 
                code={`SELECT * FROM users
WHERE username='admin'
AND password='' OR '1'='1'`} 
              />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold font-mono text-cyber-dim block">Because:</span>
              <CodeBox lang="SQL" code="'1'='1'" />
              <p className="text-sm text-cyber-text text-justify leading-relaxed">
                is always true, the condition can make the query return records unexpectedly. In a poorly designed demo application, this can bypass authentication.
              </p>
            </div>
          </div>

          {/* Secure Section */}
          <div className="space-y-3 pt-4 border-t border-cyber-border/40">
            <h4 className="text-xs font-bold font-mono text-cyber-green uppercase tracking-wider">
              Secure version:
            </h4>
            <CodeBox 
              lang="Python" 
              code={`# Secure version
query = "SELECT * FROM users WHERE username=? AND password=?"
db.execute(query, (username, password))`} 
            />

            <p className="text-sm text-cyber-text text-justify leading-relaxed">
              This keeps user input as data rather than executable SQL code.
            </p>
          </div>
        </div>
      </div>

      {/* Sandbox Redirection Card */}
      <div className="bg-cyber-card border border-cyber-border/70 rounded-2xl p-8 text-center space-y-5 shadow-2xl relative overflow-hidden">
        <span className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyber-blue to-transparent" />
        <h3 className="font-sans font-extrabold text-lg text-cyber-title tracking-wider uppercase">
          Ready to Test the Vulnerability?
        </h3>
        <p className="text-sm text-cyber-text text-justify leading-relaxed">
          Now that you understand how Dynamic String Concatenation leads to SQL Injection, try exploiting the live backend environment in our hands-on simulator!
        </p>
        <div className="pt-2">
          <Link
            to="/classic-injection"
            className="inline-flex items-center gap-2 bg-cyber-blue hover:bg-cyber-blue-light text-white px-8 py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_20px_rgba(26,106,255,0.3)] hover:shadow-[0_0_30px_rgba(26,106,255,0.5)] transform hover:-translate-y-0.5"
          >
            <Terminal className="w-4 h-4" />
            Launch Classic SQL Injection Simulator
          </Link>
        </div>
      </div>


    </div>
  );
}
