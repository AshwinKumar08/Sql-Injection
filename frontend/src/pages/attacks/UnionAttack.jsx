import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldAlert, Terminal, Database } from 'lucide-react';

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
    const vars = ['username', 'password', 'query', 'cursor'];
    vars.forEach(v => {
      const regex = new RegExp(`\\b(${v})\\b`, 'g');
      escaped = escaped.replace(regex, '<span class="text-code-variable font-semibold">$1</span>');
    });

    // 4. Highlight functions, methods, builtins
    escaped = escaped.replace(/\b(request\.form|db\.execute|cursor\.execute)\b/g, '<span class="text-code-function font-semibold">$1</span>');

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
    const sqlKeywords = ['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'UNION', 'ORDER BY', 'NULL'];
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

export default function UnionAttack() {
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
          UNION <span className="text-cyber-blue">Attack</span>
        </h1>
        <p className="text-cyber-text text-sm text-justify leading-relaxed font-medium">
          Leveraging the SQL UNION operator to append malicious statements to primary queries, enabling direct leakage of unauthorized database registers.
        </p>
      </div>

      {/* Educational Explainer Content */}
      <div className="space-y-6">
        <p className="text-sm text-cyber-text text-justify leading-relaxed">
          A UNION attack (or UNION-based SQL Injection) happens when an attacker uses the SQL UNION operator to combine the result of the original query with another query and retrieve data that the application was never supposed to show.
        </p>

        <p className="text-sm text-cyber-text text-justify leading-relaxed font-medium">
          The SQL UNION operator merges results from two SELECT statements (they must have the same number of columns and compatible data types).
        </p>

        {/* Normal Query Example */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 space-y-4">
          <h3 className="font-sans font-bold text-base text-cyber-title tracking-wider uppercase">
            Normal query example
          </h3>
          
          <p className="text-sm text-cyber-text text-justify">
            Imagine an online store (similar to your Golimar-style demo project) has a search box:
          </p>

          <CodeBox 
            lang="SQL" 
            code={`SELECT id, product_name, price
FROM products
WHERE product_name = '$search';`}
          />

          <p className="text-sm text-cyber-text">
            If a normal user searches:
          </p>
          <div className="bg-cyber-black/50 p-3 rounded border border-cyber-border/30 text-xs font-mono">
            <span className="text-cyber-dim block mb-1">Search input:</span>
            <span className="text-cyber-blue-light font-bold">Laptop</span>
          </div>

          <p className="text-sm text-cyber-text">The query becomes:</p>
          <CodeBox 
            lang="SQL" 
            code={`SELECT id, product_name, price
FROM products
WHERE product_name = 'Laptop';`}
          />
        </div>

        {/* Injected UNION Attack Example */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 space-y-5">
          <h3 className="font-sans font-bold text-base text-cyber-red tracking-wider uppercase flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-cyber-red" />
            Example of a UNION-based injection
          </h3>

          <p className="text-sm text-cyber-text">An attacker enters:</p>
          <div className="bg-[#ff3a3a]/5 p-3 rounded border border-cyber-red/25 text-xs font-mono">
            <span className="text-cyber-red font-bold block mb-1">Search input:</span>
            <span className="text-cyber-text font-bold">' UNION SELECT username, password, email FROM users --</span>
          </div>

          <p className="text-sm text-cyber-text">The resulting query becomes:</p>
          <CodeBox 
            lang="SQL" 
            code={`SELECT id, product_name, price
FROM products
WHERE product_name = ''
UNION
SELECT username, password, email
FROM users --';`}
          />

          <p className="text-sm text-cyber-text text-justify leading-relaxed">
            Now instead of showing products only, the application may accidentally return:
          </p>

          {/* Table display */}
          <div className="bg-cyber-pre border border-cyber-border rounded-xl overflow-hidden shadow-lg select-text text-xs font-mono">
            <table className="w-full text-left">
              <thead className="bg-cyber-header border-b border-cyber-border/70 text-cyber-dim">
                <tr>
                  <th className="py-3 px-4 font-semibold uppercase">id / username</th>
                  <th className="py-3 px-4 font-semibold uppercase">product_name / password</th>
                  <th className="py-3 px-4 font-semibold uppercase">price / email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyber-border/20 text-cyber-text">
                <tr className="hover:bg-cyber-blue/5">
                  <td className="py-3 px-4 font-bold text-cyber-title">admin</td>
                  <td className="py-3 px-4">qwerty123</td>
                  <td className="py-3 px-4 text-cyber-blue-light">admin@example.com</td>
                </tr>
                <tr className="hover:bg-cyber-blue/5">
                  <td className="py-3 px-4 font-bold text-cyber-title">john</td>
                  <td className="py-3 px-4">pass123</td>
                  <td className="py-3 px-4 text-cyber-blue-light">john@example.com</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="text-sm text-cyber-text text-justify font-semibold">
            The attacker has abused UNION to combine product results with user data.
          </p>
        </div>

        {/* Discovering columns */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 space-y-4">
          <h3 className="font-sans font-bold text-base text-cyber-title tracking-wider uppercase">
            How attackers usually discover the number of columns
          </h3>

          <p className="text-sm text-cyber-text text-justify leading-relaxed">
            Before using UNION, attackers often test:
          </p>

          <CodeBox 
            lang="SQL" 
            code={`' ORDER BY 1 --
' ORDER BY 2 --
' ORDER BY 3 --
' ORDER BY 4 --`}
          />

          <p className="text-sm text-cyber-text text-justify">or</p>

          <CodeBox 
            lang="SQL" 
            code={`' UNION SELECT NULL,NULL,NULL --`}
          />

          <p className="text-sm text-cyber-text text-justify leading-relaxed">
            until the number of columns matches the original query.
          </p>
        </div>

        {/* Requirements/Conditions */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 space-y-4">
          <h3 className="font-sans font-bold text-base text-cyber-title tracking-wider uppercase">
            Conditions for a UNION attack to work
          </h3>

          <ul className="list-disc pl-5 space-y-2 text-sm text-cyber-text leading-relaxed text-justify">
            <li>The original query must return data with <code className="bg-cyber-input border border-cyber-border font-mono px-1 rounded text-cyber-blue-light">SELECT</code></li>
            <li>The attacker must know (or discover) the number of columns</li>
            <li>Data types should be compatible</li>
            <li>Returned results must be visible in the webpage</li>
          </ul>
        </div>

        {/* Prevention strategies */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 space-y-4">
          <h3 className="font-sans font-bold text-base text-cyber-green tracking-wider uppercase">
            Prevention
          </h3>

          <p className="text-sm text-cyber-text text-justify">Use:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-cyber-text leading-relaxed text-justify mb-2">
            <li>Prepared statements / parameterized queries</li>
            <li>ORM frameworks (e.g., SQLAlchemy, Laravel Eloquent)</li>
            <li>Input validation</li>
            <li>Least-privilege database accounts</li>
          </ul>

          <div className="space-y-4 pt-3 border-t border-cyber-border/40">
            <div>
              <span className="text-xs font-mono font-bold text-cyber-red block uppercase tracking-wider mb-1">Unsafe:</span>
              <CodeBox 
                lang="Python" 
                code={`query = "SELECT * FROM users WHERE username = '" + username + "'"`}
              />
            </div>

            <div>
              <span className="text-xs font-mono font-bold text-cyber-green block uppercase tracking-wider mb-1">Safe:</span>
              <CodeBox 
                lang="Python" 
                code={`cursor.execute(
    "SELECT * FROM users WHERE username=?",
    (username,)
)`}
              />
            </div>
          </div>
        </div>

        {/* Demo context callout */}
        <div className="bg-cyber-blue/5 border border-cyber-blue/30 rounded-xl p-4 text-xs font-mono leading-relaxed text-cyber-blue-light flex gap-3 items-start">
          <ShieldAlert className="w-5 h-5 shrink-0 text-cyber-blue" />
          <div>
            <span className="font-bold text-cyber-title uppercase block mb-1">Since you're building a cybersecurity SQLi course/demo site, a visual example helps:</span>
            This is a conceptual educational example for understanding how UNION-based SQL injection works in a controlled lab environment.
          </div>
        </div>
      </div>

      {/* Sandbox Redirection Card */}
      <div className="bg-cyber-card border border-cyber-border/70 rounded-2xl p-8 text-center space-y-5 shadow-2xl relative overflow-hidden">
        <span className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyber-blue to-transparent" />
        <h3 className="font-sans font-extrabold text-lg text-cyber-title tracking-wider uppercase">
          Ready to Test the Vulnerability?
        </h3>
        <p className="text-sm text-cyber-text text-justify leading-relaxed text-center">
          Now that you understand how SQL UNION queries can leak data, try exploiting the live backend environment in our hands-on simulator!
        </p>
        <div className="pt-2">
          <Link
            to="/union-attack"
            className="inline-flex items-center gap-2 bg-cyber-blue hover:bg-cyber-blue-light text-white px-8 py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_20px_rgba(26,106,255,0.3)] hover:shadow-[0_0_30px_rgba(26,106,255,0.5)] transform hover:-translate-y-0.5"
          >
            <Database className="w-4 h-4" />
            Launch UNION Attack Simulator
          </Link>
        </div>
      </div>
    </div>
  );
}
