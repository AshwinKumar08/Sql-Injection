import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Globe, Terminal, Play, RotateCcw, ShieldAlert, Server, Wifi, Cpu, CheckCircle2, XCircle, Code } from 'lucide-react';
import { saveTestLog } from '../utils/logger';

export default function RemoteLoginBypass() {
  const [targetUrl, setTargetUrl] = useState('example.com/login');
  const [payload, setPayload] = useState("admin' --");
  const [simulating, setSimulating] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [consoleLogs, setConsoleLogs] = useState([]);
  const [simResult, setSimResult] = useState(null); // 'success' | 'failed' | null
  const logsEndRef = useRef(null);

  const presets = [
    { name: "Legacy Corp Portal", url: "corp-portal.net/login", payload: "admin' --", desc: "Classic double-dash comment bypass" },
    { name: "SQL-Secured Bank", url: "demo-bank.sec/auth/login", payload: "' OR '1'='1' --", desc: "Tautology bypass statement" },
    { name: "Vulnerable E-Shop", url: "shop-vulnerable.org/signin", payload: "admin' #", desc: "MySQL hash character comment bypass" }
  ];

  const handlePresetSelect = (preset) => {
    if (simulating) return;
    setTargetUrl(preset.url);
    setPayload(preset.payload);
    setSimResult(null);
    setCurrentStep(0);
    setConsoleLogs([]);
  };

  useEffect(() => {
    if (consoleLogs.length === 0) return;
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [consoleLogs]);

  const addLog = (text, type = 'info', delay = 0) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        setConsoleLogs((prev) => [...prev, { text, type, timestamp: new Date().toLocaleTimeString() }]);
        resolve();
      }, delay);
    });
  };

  const handleSimulate = async () => {
    if (simulating) return;
    if (!targetUrl) {
      alert("Please enter a target URL!");
      return;
    }
    if (!payload) {
      alert("Please enter a SQL injection payload!");
      return;
    }

    setSimulating(true);
    setSimResult(null);
    setCurrentStep(1);
    setConsoleLogs([]);

    // Step 1: Resolving Host
    await addLog(`[SYSTEM] Starting remote bypass scan against: ${targetUrl}`, 'system', 0);
    await addLog(`[DNS] Resolving hostname "${targetUrl.split('/')[0]}"...`, 'info', 600);
    
    // Check if valid URL or dummy
    const hostIp = `198.51.100.${Math.floor(Math.random() * 254) + 1}`;
    await addLog(`[DNS] Resolved hostname to target node IP: ${hostIp}`, 'success', 800);
    
    // Step 2: Connection
    setCurrentStep(2);
    await addLog(`[CONNECT] Establishing TCP handshake with host ${hostIp} on port 443...`, 'info', 700);
    await addLog(`[CONNECT] TCP connection successful. Active session acquired.`, 'success', 500);
    await addLog(`[SSL/TLS] Handshake complete. Cipher Suite: TLS_AES_256_GCM_SHA384 (Secure Pipe)`, 'info', 400);

    // Step 3: Probing Endpoint
    setCurrentStep(3);
    const path = targetUrl.includes('/') ? '/' + targetUrl.split('/').slice(1).join('/') : '/login';
    await addLog(`[PROBE] Scanning remote endpoint schema at: ${path}`, 'info', 800);
    await addLog(`[PROBE] Remote parameter parsing form detected. Content-Type: application/x-www-form-urlencoded`, 'success', 600);
    
    // Step 4: Dispatch Payload
    setCurrentStep(4);
    await addLog(`[PAYLOAD] Assembling SQL injection sequence...`, 'info', 700);
    await addLog(`[PAYLOAD] Form Parameters: username="${payload}" | password="[random_probe_key]"`, 'warning', 400);
    await addLog(`[HTTP] Sending HTTP POST request containing injection payload to target...`, 'info', 500);

    // Step 5: Receive Response
    setCurrentStep(5);
    await addLog(`[HTTP] Dispatching socket bytes...`, 'info', 600);
    
    // Evaluate if the payload bypasses login logic
    const isBypass = payload.includes("'") && (
      payload.includes('--') ||
      payload.includes('#') ||
      payload.toLowerCase().includes("or '1'='1") ||
      payload.toLowerCase().includes("or 1=1")
    );

    if (isBypass) {
      await addLog(`[HTTP] Status 200 OK response packet received back in 245ms.`, 'success', 800);
      await addLog(`[RESPONSE] Parsing response payload...`, 'info', 500);
      await addLog(`[SECURITY_SIGNAL] Response redirect header detected: Location: /dashboard`, 'warning', 400);
      await addLog(`[SECURITY_SIGNAL] Established session cookie: SESSION_TOKEN=eyJhbGciOiJIUzI1NiIsInR5c...`, 'success', 300);
      await addLog(`[RESULT] SUCCESS! Remote SQL Injection Bypass completed. Authorized as Administrative role.`, 'success', 600);
      setSimResult('success');
      saveTestLog('Login Bypass', payload, 'EXPLOITED', `SELECT * FROM users WHERE username = '${payload}' AND password = '[password]'`);
    } else {
      await addLog(`[HTTP] Status 200 OK response packet received back in 189ms.`, 'success', 800);
      await addLog(`[RESPONSE] Parsing response payload...`, 'info', 500);
      await addLog(`[SECURITY_SIGNAL] Content body verification failed. Renders: "Invalid username or password."`, 'danger', 600);
      await addLog(`[RESULT] EXPLOIT FAILED. Target did not bypass authentication. Payload did not close SQL brackets or comment out password checks correctly.`, 'danger', 600);
      setSimResult('failed');
      saveTestLog('Login Bypass', payload, 'BLOCKED', `SELECT * FROM users WHERE username = '${payload}' AND password = '[password]'`);
    }

    setSimulating(false);
  };

  const handleClear = () => {
    if (simulating) return;
    setTargetUrl('example.com/login');
    setPayload("admin' --");
    setConsoleLogs([]);
    setSimResult(null);
    setCurrentStep(0);
  };

  return (
    <div className="space-y-8 select-none w-full">
      {/* Back Link */}
      <Link to="/attacks" className="inline-flex items-center gap-2 text-xs font-mono text-cyber-dim hover:text-cyber-blue transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" />
        back to attacks dashboard
      </Link>

      {/* Header Info */}
      <div className="flex flex-col gap-2 border-b border-cyber-border/40 pb-6">
        <h1 className="text-3xl font-extrabold text-cyber-title tracking-wide uppercase">
          Remote Login <span className="text-cyber-blue">Bypass Environment</span>
        </h1>
        <p className="text-cyber-text text-sm text-justify w-full leading-relaxed font-medium">
          Simulate how penetration testing tools test remote endpoints for SQL Injection vulnerabilities. Enter a virtual target, configure your bypass payloads, and analyze socket-level communication logs step-by-step.
        </p>
      </div>

      {/* Target Settings Card */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 relative overflow-hidden space-y-5 shadow-lg w-full">
        <span className="absolute top-0 left-0 right-0 h-[2px] bg-cyber-blue" />
        <h3 className="font-sans font-bold text-base text-cyber-title tracking-widest uppercase flex items-center gap-2">
          <Server className="w-4 h-4 text-cyber-blue" />
          Target Settings
        </h3>

        <div className="space-y-4 font-mono text-xs">
          {/* Target URL */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-cyber-blue uppercase tracking-wider">
              Target Endpoint URL
            </label>
            <div className="relative">
              <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-cyber-dim/60" />
              <input
                type="text"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                disabled={simulating}
                placeholder="example.com/login"
                className="w-full bg-cyber-input border border-cyber-border rounded-lg pl-10 pr-4 py-2.5 text-cyber-text placeholder-cyber-dim/40 focus:outline-none focus:border-cyber-blue focus:ring-1 focus:ring-cyber-blue/20 transition-all font-bold tracking-wide"
              />
            </div>
          </div>

          {/* SQL Payload */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-cyber-blue uppercase tracking-wider">
              SQL Injection Payload
            </label>
            <div className="relative">
              <Code className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-cyber-dim/60" />
              <input
                type="text"
                value={payload}
                onChange={(e) => setPayload(e.target.value)}
                disabled={simulating}
                placeholder="admin' --"
                className="w-full bg-cyber-input border border-cyber-border rounded-lg pl-10 pr-4 py-2.5 text-cyber-text placeholder-cyber-dim/40 focus:outline-none focus:border-cyber-blue focus:ring-1 focus:ring-cyber-blue/20 transition-all text-cyber-red font-bold font-mono tracking-wider"
              />
            </div>
          </div>
        </div>

        {/* Execute & Reset Controls */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={handleSimulate}
            disabled={simulating}
            className={`flex-1 flex items-center justify-center gap-2 bg-cyber-blue hover:bg-cyber-blue-light text-white py-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_15px_var(--accent-glow)] ${
              simulating ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <Play className={`w-3.5 h-3.5 ${simulating ? 'animate-spin' : ''}`} />
            {simulating ? "Executing..." : "Execute Bypass"}
          </button>
          <button
            onClick={handleClear}
            disabled={simulating}
            className={`p-3 bg-transparent hover:bg-cyber-border/30 border border-cyber-border text-cyber-dim hover:text-cyber-text rounded-lg transition-all cursor-pointer ${
              simulating ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            title="Reset Input Forms"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 relative overflow-hidden space-y-4 w-full">
        <h3 className="font-sans font-bold text-xs text-cyber-dim tracking-widest uppercase">
          Simulated Target Presets
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
          {presets.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => handlePresetSelect(preset)}
              disabled={simulating}
              className="w-full text-left bg-cyber-black/40 hover:bg-cyber-blue/5 border border-cyber-border hover:border-cyber-blue/30 rounded-lg p-3.5 transition-all cursor-pointer group flex flex-col justify-between h-full"
            >
              <div className="w-full space-y-1.5">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-xs font-bold text-cyber-title group-hover:text-cyber-blue transition-colors truncate">
                    {preset.name}
                  </span>
                  <span className="text-[8px] text-[#ff3a3a] border border-[#ff3a3a]/30 px-1.5 py-0.25 rounded bg-[#ff3a3a]/5 shrink-0 uppercase tracking-wider">
                    vulnerable
                  </span>
                </div>
                <div className="text-[10px] text-cyber-dim font-bold truncate">
                  URL: {preset.url}
                </div>
              </div>
              <div className="text-[10px] text-cyber-blue-light mt-3 font-mono w-full border-t border-cyber-border/30 pt-2 shrink-0">
                Payload: <code className="bg-cyber-input px-1 py-0.5 rounded text-cyber-red break-all">{preset.payload}</code>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Simulation Progress Timeline */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 font-mono text-xs space-y-4 shadow-lg w-full">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-cyber-blue tracking-wider uppercase flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-cyber-blue" />
            status
          </span>
          <span className="text-[10px] text-cyber-dim font-bold">
            {currentStep === 0 ? "STANDBY" : `PHASE ${currentStep} / 5`}
          </span>
        </div>

        {/* Micro Progress Bar */}
        <div className="w-full bg-cyber-black h-1.5 rounded-full overflow-hidden border border-cyber-border">
          <div 
            className="bg-cyber-blue h-full transition-all duration-500 shadow-[0_0_8px_var(--accent-glow)]"
            style={{ width: `${(currentStep / 5) * 100}%` }}
          />
        </div>

        {/* Stages Icons Grid */}
        <div className="grid grid-cols-5 gap-2 text-center text-[9px] font-bold tracking-wider text-cyber-dim">
          <div className={currentStep >= 1 ? "text-cyber-blue" : ""}>1. DNS</div>
          <div className={currentStep >= 2 ? "text-cyber-blue" : ""}>2. TCP</div>
          <div className={currentStep >= 3 ? "text-cyber-blue" : ""}>3. PROBE</div>
          <div className={currentStep >= 4 ? "text-cyber-blue" : ""}>4. INJECT</div>
          <div className={currentStep >= 5 ? "text-cyber-blue" : ""}>5. VERIFY</div>
        </div>
      </div>

      {/* Console Monitor Panel */}
      <div className="bg-cyber-pre border border-cyber-border rounded-xl w-full flex flex-col overflow-hidden min-h-[350px] shadow-2xl relative">
        {/* Header bar */}
        <div className="bg-cyber-card border-b border-cyber-border/70 px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-cyber-red" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
            <div className="w-2.5 h-2.5 rounded-full bg-cyber-green" />
            <span className="text-[10px] font-mono font-bold text-cyber-dim tracking-wider ml-2 uppercase flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5" />
              terminal://{targetUrl.split('/')[0]}
            </span>
          </div>
          <div className="flex items-center gap-1 text-[9px] font-mono text-cyber-dim">
            <Wifi className="w-3 h-3 text-cyber-green animate-pulse" />
            ONLINE
          </div>
        </div>

        {/* Terminal Body */}
        <div className="flex-1 p-4 overflow-y-auto font-mono text-[11px] leading-relaxed space-y-2 max-h-[360px] custom-scrollbar">
          {consoleLogs.length === 0 ? (
            <div className="text-cyber-dim/40 h-full flex flex-col items-center justify-center text-center p-8 select-none">
              <Terminal className="w-10 h-10 mb-2 opacity-20" />
              <span>Scanner Console Idle.</span>
              <span className="text-[10px] block mt-1">Configure Target parameters and trigger "Execute Bypass" to launch exploit simulation pipeline.</span>
            </div>
          ) : (
            consoleLogs.map((log, index) => {
              let colorClass = "text-cyber-text";
              if (log.type === 'system') colorClass = "text-cyber-blue font-bold";
              if (log.type === 'success') colorClass = "text-cyber-green font-bold";
              if (log.type === 'warning') colorClass = "text-[#ffbd2e] font-bold";
              if (log.type === 'danger') colorClass = "text-[#ff3a3a] font-bold";
              
              return (
                <div key={index} className={`flex items-start gap-2 ${colorClass}`}>
                  <span className="text-cyber-dim/50 shrink-0 font-normal">[{log.timestamp}]</span>
                  <span className="whitespace-pre-wrap select-text">{log.text}</span>
                </div>
              );
            })
          )}
          <div ref={logsEndRef} />
        </div>

        {/* Result Overlay Block */}
        {simResult && (
          <div className="border-t border-cyber-border/70 p-4 bg-cyber-card/90 backdrop-blur-sm shrink-0 animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {simResult === 'success' ? (
                  <div className="w-10 h-10 rounded-lg bg-cyber-green/10 border border-cyber-green/30 flex items-center justify-center text-cyber-green">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-cyber-red/10 border border-cyber-red/30 flex items-center justify-center text-cyber-red">
                    <XCircle className="w-5 h-5" />
                  </div>
                )}
                <div>
                  <span className={`text-xs font-bold uppercase tracking-wider block ${
                    simResult === 'success' ? 'text-cyber-green' : 'text-cyber-red'
                  }`}>
                    {simResult === 'success' ? "EXPLOIT MATCH SUCCESS" : "EXPLOIT VERIFICATION FAILED"}
                  </span>
                  <span className="text-[10px] text-cyber-dim font-bold font-mono">
                    Target endpoint: {targetUrl}
                  </span>
                </div>
              </div>

              <div className="text-[10px] font-mono font-bold">
                {simResult === 'success' ? (
                  <span className="text-cyber-green border border-cyber-green/30 bg-cyber-green/5 px-2.5 py-1.5 rounded uppercase">
                    Vulnerable
                  </span>
                ) : (
                  <span className="text-cyber-dim border border-cyber-border px-2.5 py-1.5 rounded uppercase">
                    Not Vulnerable
                  </span>
                )}
              </div>
            </div>

            {simResult === 'success' ? (
              <div className="mt-3 bg-cyber-green/5 border border-cyber-green/20 rounded-lg p-3 text-[11px] font-mono text-cyber-green leading-normal">
                <span className="font-bold uppercase block mb-1">Why this injection bypass succeeded:</span>
                The target system interpolated the SQL parameter input directly into the database query execution scope. 
                Adding <code className="bg-cyber-black text-[#ffbd2e] px-1 py-0.25 rounded font-mono font-bold">{payload}</code> successfully closed the username quotes and neutralized the trailing password verification conditional blocks via single-line comments.
              </div>
            ) : (
              <div className="mt-3 bg-cyber-red/5 border border-cyber-red/20 rounded-lg p-3 text-[11px] font-mono text-cyber-dim leading-normal">
                <span className="font-bold uppercase text-cyber-red block mb-1">Why this query failed:</span>
                The SQL statement did not successfully short-circuit the database parser logic. Ensure you are inserting matching quotes, comments (like <code className="bg-cyber-black text-[#ffbd2e] px-1 py-0.25 rounded font-mono">--</code> or <code className="bg-cyber-black text-[#ffbd2e] px-1 py-0.25 rounded font-mono">#</code>), or tautology logic structures.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Educational Caution Alert */}
      <div className="bg-cyber-blue/5 border border-cyber-blue/30 rounded-xl p-4 text-xs font-mono leading-relaxed text-cyber-blue-light flex gap-3 items-start w-full">
        <ShieldAlert className="w-5 h-5 shrink-0 text-cyber-blue animate-pulse" />
        <div>
          <span className="font-bold text-cyber-title uppercase block mb-1">🛡 EDUCATIONAL SIMULATOR MODE</span>
          To comply with cyber safety frameworks and protect real-world systems, this module operates in a simulated laboratory. ⚙️
          No actual network requests are dispatched to remote servers; instead, the connection pipe, DNS lookups, TCP handshakes, 
          and exploit sequences are simulated in real-time in client memory for training purposes.
        </div>
      </div>
    </div>
  );
}
