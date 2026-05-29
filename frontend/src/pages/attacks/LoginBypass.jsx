import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldAlert, Terminal } from 'lucide-react';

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
    const sqlKeywords = ['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'UNION', 'TRUE'];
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

export default function LoginBypass() {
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
          Login <span className="text-cyber-blue">Bypass</span>
        </h1>
        <p className="text-cyber-text text-sm text-justify leading-relaxed font-medium">
          Manipulating authentication queries to bypass verification checkpoints entirely and log in without knowing a user's password.
        </p>
      </div>

      {/* Educational Explainer Content */}
      <div className="space-y-6">
        <p className="text-sm text-cyber-text text-justify leading-relaxed">
          A login bypass SQL injection happens when an application builds a login query by directly inserting user input into SQL statements, allowing an attacker to manipulate the query logic and authenticate without knowing a real username or password.
        </p>

        {/* Vulnerable Code block */}
        <div className="space-y-2">
          <h3 className="font-sans font-bold text-base text-cyber-title tracking-wide uppercase">
            The classic vulnerable code looks like this:
          </h3>
          <CodeBox 
            lang="Python" 
            code={`# Vulnerable example (Flask/Python)

username = request.form['username']
password = request.form['password']

query = f"""
SELECT * FROM users
WHERE username = '{username}'
AND password = '{password}'
"""`}
          />
        </div>

        {/* Normal Login Scenario */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 space-y-4">
          <h3 className="font-sans font-bold text-base text-cyber-title tracking-wider uppercase">
            If a normal user enters:
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="bg-cyber-black/50 p-3 rounded border border-cyber-border/30">
              <span className="text-cyber-dim block mb-1">Username:</span>
              <span className="text-cyber-blue-light font-bold">john</span>
            </div>
            <div className="bg-cyber-black/50 p-3 rounded border border-cyber-border/30">
              <span className="text-cyber-dim block mb-1">Password:</span>
              <span className="text-cyber-blue-light font-bold">mypassword</span>
            </div>
          </div>

          <p className="text-sm text-cyber-text text-justify">The database receives:</p>
          <CodeBox 
            lang="SQL" 
            code={`SELECT * FROM users
WHERE username='john'
AND password='mypassword';`}
          />
        </div>

        {/* Injected Login Scenario */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 space-y-5">
          <h3 className="font-sans font-bold text-base text-cyber-red tracking-wider uppercase flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-cyber-red" />
            Example of a login bypass attack
          </h3>

          <p className="text-sm text-cyber-text text-justify leading-relaxed">
            Suppose an attacker enters:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="bg-[#ff3a3a]/5 p-3 rounded border border-cyber-red/25">
              <span className="text-cyber-red font-bold block mb-1">Username:</span>
              <span className="text-cyber-text font-bold">admin' OR '1'='1' --</span>
            </div>
            <div className="bg-cyber-black/50 p-3 rounded border border-cyber-border/30">
              <span className="text-cyber-dim block mb-1">Password:</span>
              <span className="text-cyber-text">anything</span>
            </div>
          </div>

          <p className="text-sm text-cyber-text text-justify">The generated SQL becomes:</p>
          <CodeBox 
            lang="SQL" 
            code={`SELECT * FROM users
WHERE username='admin' OR '1'='1' --'
AND password='anything';`}
          />

          <div className="space-y-3 pt-3 border-t border-cyber-border/40 text-sm text-cyber-text">
            <span className="font-bold text-cyber-title uppercase block tracking-wide font-mono text-xs">Let's examine it:</span>
            <ul className="list-disc pl-5 space-y-2 leading-relaxed text-justify">
              <li><code className="bg-cyber-input border border-cyber-border text-cyber-blue-light font-mono px-1.5 py-0.5 rounded">username='admin'</code> searches for the administrative account</li>
              <li><code className="bg-cyber-input border border-cyber-border text-cyber-blue-light font-mono px-1.5 py-0.5 rounded">OR '1'='1'</code> injects a logical alternative</li>
              <li><code className="bg-cyber-input border border-cyber-border text-cyber-blue-light font-mono px-1.5 py-0.5 rounded">'1'='1'</code> is always true</li>
              <li><code className="bg-cyber-input border border-cyber-border text-cyber-red font-mono px-1.5 py-0.5 rounded">--</code> comments out the rest of the SQL query, completely ignoring password checks</li>
            </ul>
          </div>

          <p className="text-sm text-cyber-text text-justify">Effectively SQL sees:</p>
          <CodeBox 
            lang="SQL" 
            code={`SELECT * FROM users
WHERE TRUE;`}
          />

          <p className="text-sm text-cyber-text text-justify leading-relaxed">
            The application may then log the attacker in as the first user returned from the database (often admin in poorly designed systems).
          </p>
        </div>

        {/* Visualization diagram */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 space-y-6 relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-cyber-blue/5 blur-[80px] rounded-full pointer-events-none" />
          
          <h3 className="font-sans font-bold text-base text-cyber-title tracking-wider uppercase">
            Visualization
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-mono">
            {/* Normal Diagram */}
            <div className="bg-cyber-black/70 border border-cyber-border/40 p-5 rounded-xl space-y-4">
              <span className="text-[10px] font-bold text-cyber-blue tracking-widest block uppercase border-b border-cyber-border/30 pb-2">
                Normal Login
              </span>
              <div className="space-y-1 bg-cyber-card/60 p-2.5 rounded border border-cyber-border/20">
                <span className="text-cyber-dim block text-[10px]">User Input:</span>
                <div>username = john</div>
                <div>password = secret</div>
              </div>
              <div className="text-center text-cyber-dim">↓</div>
              <div className="bg-cyber-card/60 p-2.5 rounded border border-cyber-border/20 text-cyber-blue-light whitespace-pre-wrap font-bold break-all leading-normal">
                SELECT * FROM users
                WHERE username='john'
                AND password='secret'
              </div>
              <div className="text-center text-cyber-dim">↓</div>
              <div className="bg-cyber-green/10 border border-cyber-green/30 text-cyber-green p-2.5 rounded font-bold text-center">
                ✓ Access only if credentials match
              </div>
            </div>

            {/* Injected Diagram */}
            <div className="bg-[#ff3a3a]/5 border border-cyber-red/25 p-5 rounded-xl space-y-4">
              <span className="text-[10px] font-bold text-cyber-red tracking-widest block uppercase border-b border-cyber-red/20 pb-2">
                Injected Login
              </span>
              <div className="space-y-1 bg-cyber-card/60 p-2.5 rounded border border-cyber-border/20">
                <span className="text-cyber-red block text-[10px] font-bold">User Input:</span>
                <div className="text-cyber-red/80 font-bold">username = admin' OR '1'='1' --</div>
                <div>password = test</div>
              </div>
              <div className="text-center text-cyber-dim">↓</div>
              <div className="bg-cyber-card/60 p-2.5 rounded border border-cyber-border/20 text-cyber-red/90 whitespace-pre-wrap font-bold break-all leading-normal">
                SELECT * FROM users
                WHERE username='admin'
                OR '1'='1'
              </div>
              <div className="text-center text-cyber-dim">↓</div>
              <div className="bg-cyber-red/10 border border-cyber-red/30 text-cyber-red p-2.5 rounded font-bold text-center animate-pulse">
                ✓ Authentication bypass
              </div>
            </div>
          </div>
        </div>

        {/* Prevention strategies */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 space-y-4">
          <h3 className="font-sans font-bold text-base text-cyber-green tracking-wider uppercase">
            How to prevent it
          </h3>

          <p className="text-sm text-cyber-text text-justify font-bold">
            Never concatenate user input into SQL.
          </p>

          <p className="text-sm text-cyber-text text-justify leading-relaxed">
            Use parameterized queries / prepared statements:
          </p>

          <CodeBox 
            lang="Python" 
            code={`query = """
SELECT * FROM users
WHERE username = ? AND password = ?
"""

cursor.execute(query, (username, password))`}
          />

          <p className="text-sm text-cyber-text text-justify leading-relaxed font-semibold">
            Now the database treats input only as data, not as SQL code.
          </p>
        </div>

      </div>

      {/* Sandbox Redirection Card */}
      <div className="bg-cyber-card border border-cyber-border/70 rounded-2xl p-8 text-center space-y-5 shadow-2xl relative overflow-hidden">
        <span className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyber-blue to-transparent" />
        <h3 className="font-sans font-extrabold text-lg text-cyber-title tracking-wider uppercase">
          Ready to Test the Vulnerability?
        </h3>
        <p className="text-sm text-cyber-text text-justify leading-relaxed text-center">
          Now that you understand how SQL login bypasses occur, try exploiting the live backend environment in our hands-on simulator!
        </p>
        <div className="pt-2">
          <Link
            to="/login-bypass"
            className="inline-flex items-center gap-2 bg-cyber-blue hover:bg-cyber-blue-light text-white px-8 py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_20px_rgba(26,106,255,0.3)] hover:shadow-[0_0_30px_rgba(26,106,255,0.5)] transform hover:-translate-y-0.5"
          >
            <Terminal className="w-4 h-4" />
            Launch Login Bypass Simulator
          </Link>
        </div>
      </div>
    </div>
  );
}
