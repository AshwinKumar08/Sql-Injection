import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Globe, Terminal, Play, RotateCcw, ShieldAlert, Server, Wifi, Cpu, CheckCircle2, XCircle, Code, Trash2, AlertTriangle } from 'lucide-react';
import { saveTestLog } from '../utils/logger';

export default function RemoteDropTable() {
  const [targetUrl, setTargetUrl] = useState('vulnerable-api.net/users/delete');
  const [payload, setPayload] = useState("1'; DROP TABLE users; --");
  const [simulating, setSimulating] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [consoleLogs, setConsoleLogs] = useState([]);
  const [simResult, setSimResult] = useState(null); // 'success' | 'failed' | null
  const logsEndRef = useRef(null);

  const presets = [
    { name: "Admin Deletion API", url: "vulnerable-api.net/users/delete", payload: "1'; DROP TABLE users; --", desc: "Stacked queries dropping critical user catalog" },
    { name: "Forum Vulnerable Node", url: "forum-vulnerable.com/post?id=12", payload: "12'; DROP TABLE posts; --", desc: "Destructive drop targeting message tables" },
    { name: "Legacy Corporate System", url: "corp-legacy.org/view?code=E1", payload: "E1'; DROP TABLE schema_details; --", desc: "Injecting DROP statement to delete internal schema tables" }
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

    // Step 1: DNS
    await addLog(`[SYSTEM] Starting critical destructive stacked-query simulation...`, 'system', 0);
    await addLog(`[DNS] Resolving target server endpoint "${targetUrl.split('/')[0]}"...`, 'info', 500);
    const hostIp = `198.51.100.${Math.floor(Math.random() * 254) + 1}`;
    await addLog(`[DNS] Resolved hostname to server host IP: ${hostIp}`, 'success', 600);
    
    // Step 2: TCP Handshake
    setCurrentStep(2);
    await addLog(`[CONNECT] Creating TCP handshake on target port 443 (SSL tunnel)...`, 'info', 600);
    await addLog(`[CONNECT] Connection successfully verified. Handshake success.`, 'success', 400);

    // Step 3: Probe Parameters
    setCurrentStep(3);
    const queryString = targetUrl.includes('?') ? targetUrl.split('?')[1] : 'id=1';
    const param = queryString.split('=')[0];
    await addLog(`[PROBE] Identified active input parameter: "${param}"`, 'info', 700);
    await addLog(`[PROBE] Verifying driver support for stacked queries (Multiple commands separated by semicolons)...`, 'info', 400);

    // Step 4: Inject Payload
    setCurrentStep(4);
    await addLog(`[PAYLOAD] Formulating destructive stacked commands...`, 'info', 500);
    const fullInjectedUrl = `${targetUrl.split('?')[0]}?${param}=${encodeURIComponent(payload)}`;
    await addLog(`[HTTP] Dispatched stacked POST query: POST https://${fullInjectedUrl} HTTP/1.1`, 'warning', 600);

    // Step 5: Verify Response
    setCurrentStep(5);
    await addLog(`[HTTP] Evaluating database server feedback logs...`, 'info', 600);

    const isDropSuccess = payload.toLowerCase().includes("drop") && 
                         payload.toLowerCase().includes("table") && 
                         payload.includes(";");

    if (isDropSuccess) {
      await addLog(`[DATABASE] Command 1 Executed Successfully.`, 'info', 600);
      await addLog(`[DATABASE] Command 2: DROP TABLE STATEMENT EXECUTING...`, 'danger', 800);
      await addLog(`[DATABASE] WARNING: Dropping table metadata definitions...`, 'danger', 600);
      await addLog(`[DATABASE] SUCCESS. 14,240 rows removed. Tables definition purged.`, 'success', 500);
      await addLog(`[HTTP] Status 200 OK returned. Exploit completed successfully.`, 'success', 400);
      await addLog(`[RESULT] RED ALERT! Remote Drop Table exploit executed successfully. Mock database completely destroyed!`, 'danger', 500);
      setSimResult('success');
      saveTestLog('Drop Table', payload, 'EXPLOITED', `UPDATE cart SET qty = 1 WHERE item_id = '${payload}'`);
    } else {
      await addLog(`[HTTP] Status 500 Internal Server Error returned in 120ms.`, 'danger', 700);
      await addLog(`[DATABASE] Error code: "Stacked queries are disabled or not supported by this DB driver".`, 'warning', 500);
      await addLog(`[RESULT] EXPLOIT FAILED. System rejected multiple stacked commands. Table structures are safe.`, 'success', 500);
      setSimResult('failed');
      saveTestLog('Drop Table', payload, 'BLOCKED', `UPDATE cart SET qty = 1 WHERE item_id = '${payload}'`);
    }

    setSimulating(false);
  };

  const handleClear = () => {
    if (simulating) return;
    setTargetUrl('vulnerable-api.net/users/delete');
    setPayload("1'; DROP TABLE users; --");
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
      <div className="flex flex-col gap-2 border-b border-cyber-border/40 pb-6 w-full">
        <h1 className="text-3xl font-extrabold text-cyber-title tracking-wide uppercase">
          Remote Drop Table <span className="text-cyber-red">Injection Environment</span>
        </h1>
        <p className="text-cyber-text text-sm text-justify w-full leading-relaxed font-medium">
          Simulate stacked query vulnerabilities. Stacked SQL injections allow attackers to execute entirely separate SQL statements within the same connection pipe, enabling commands such as `DROP TABLE` to permanently destroy database records.
        </p>
      </div>

      {/* Target Settings Card */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 relative overflow-hidden space-y-5 shadow-lg w-full">
        <span className="absolute top-0 left-0 right-0 h-[2px] bg-cyber-red" />
        <h3 className="font-sans font-bold text-base text-cyber-title tracking-widest uppercase flex items-center gap-2">
          <Server className="w-4 h-4 text-cyber-red" />
          Target Settings
        </h3>

        <div className="space-y-4 font-mono text-xs">
          {/* Target URL */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-cyber-blue uppercase tracking-wider">
              Target Parameter URL
            </label>
            <div className="relative">
              <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-cyber-dim/60" />
              <input
                type="text"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                disabled={simulating}
                placeholder="vulnerable-api.net/users/delete"
                className="w-full bg-cyber-input border border-cyber-border rounded-lg pl-10 pr-4 py-2.5 text-cyber-text placeholder-cyber-dim/40 focus:outline-none focus:border-cyber-blue focus:ring-1 focus:ring-cyber-blue/20 transition-all font-bold tracking-wide"
              />
            </div>
          </div>

          {/* SQL Payload */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-cyber-blue uppercase tracking-wider">
              Stacked SQL Payload
            </label>
            <div className="relative">
              <Code className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-cyber-dim/60" />
              <input
                type="text"
                value={payload}
                onChange={(e) => setPayload(e.target.value)}
                disabled={simulating}
                placeholder="1'; DROP TABLE users; --"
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
            className={`flex-1 flex items-center justify-center gap-2 bg-cyber-red hover:bg-[#ff3a3a] text-white py-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_15px_var(--accent-glow-red)] ${
              simulating ? 'opacity-50 cursor-not-allowed animate-pulse' : ''
            }`}
          >
            <Play className={`w-3.5 h-3.5 ${simulating ? 'animate-spin' : ''}`} />
            {simulating ? "Executing Drop..." : "Execute Drop"}
          </button>
          <button
            onClick={handleClear}
            disabled={simulating}
            className={`p-3 bg-transparent hover:bg-cyber-border/30 border border-cyber-border text-cyber-dim hover:text-cyber-text rounded-lg transition-all cursor-pointer ${
              simulating ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            title="Reset Forms"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 relative overflow-hidden space-y-4 w-full">
        <h3 className="font-sans font-bold text-xs text-cyber-dim tracking-widest uppercase">
          Simulated Drop Presets
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
          {presets.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => handlePresetSelect(preset)}
              disabled={simulating}
              className="w-full text-left bg-cyber-black/40 hover:bg-cyber-red/5 border border-cyber-border hover:border-cyber-red/35 rounded-lg p-3.5 transition-all cursor-pointer group flex flex-col justify-between h-full"
            >
              <div className="w-full space-y-1.5">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-xs font-bold text-cyber-title group-hover:text-cyber-red transition-colors truncate">
                    {preset.name}
                  </span>
                  <span className="text-[8px] text-cyber-red border border-cyber-red/30 px-1.5 py-0.25 rounded bg-cyber-red/10 shrink-0 font-bold uppercase tracking-wider">
                    destructive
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

      {/* Console & Results (Bottom) */}
      <div className="w-full space-y-6 pt-4 flex flex-col items-center">
        {/* Simulation Progress Timeline */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 font-mono text-xs space-y-4 shadow-lg w-full">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-cyber-red tracking-wider uppercase flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-cyber-red" />
              status
            </span>
            <span className="text-[10px] text-cyber-dim font-bold">
              {currentStep === 0 ? "STANDBY" : `PHASE ${currentStep} / 5`}
            </span>
          </div>

          {/* Micro Progress Bar */}
          <div className="w-full bg-cyber-black h-1.5 rounded-full overflow-hidden border border-cyber-border">
            <div 
              className="bg-cyber-red h-full transition-all duration-500 shadow-[0_0_8px_var(--accent-glow-red)]"
              style={{ width: `${(currentStep / 5) * 100}%` }}
            />
          </div>

          {/* Stages Icons Grid */}
          <div className="grid grid-cols-5 gap-2 text-center text-[9px] font-bold tracking-wider text-cyber-dim">
            <div className={currentStep >= 1 ? "text-cyber-red" : ""}>1. DNS</div>
            <div className={currentStep >= 2 ? "text-cyber-red" : ""}>2. TCP</div>
            <div className={currentStep >= 3 ? "text-cyber-red" : ""}>3. STACKS</div>
            <div className={currentStep >= 4 ? "text-cyber-red" : ""}>4. EXECUTE</div>
            <div className={currentStep >= 5 ? "text-cyber-red" : ""}>5. VERIFY</div>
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
          <div className="flex-1 p-4 overflow-y-auto font-mono text-[11px] leading-relaxed space-y-2 max-h-[330px] custom-scrollbar">
            {consoleLogs.length === 0 ? (
              <div className="text-cyber-dim/40 h-full flex flex-col items-center justify-center text-center p-8 select-none font-mono">
                <Terminal className="w-10 h-10 mb-2 opacity-20" />
                <span>Stacked-Query Terminal Standby.</span>
                <span className="text-[10px] block mt-1">Configure Target URL &amp; Stacked statement block, and click "Execute Drop" to trigger simulation sequence.</span>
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

          {/* Threat Level Overlay */}
          {simResult && (
            <div className="border-t border-cyber-border/70 p-4 bg-cyber-card/90 backdrop-blur-sm shrink-0 animate-fade-in">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {simResult === 'success' ? (
                    <div className="w-10 h-10 rounded-lg bg-cyber-red/10 border border-cyber-red/30 flex items-center justify-center text-cyber-red">
                      <AlertTriangle className="w-5 h-5 animate-pulse" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-cyber-green/10 border border-cyber-green/30 flex items-center justify-center text-cyber-green">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  )}
                  <div>
                    <span className={`text-xs font-bold uppercase tracking-wider block ${
                      simResult === 'success' ? 'text-cyber-red' : 'text-cyber-green'
                    }`}>
                      {simResult === 'success' ? "DATABASE STRUCTURE DESTROYED" : "STACKED EXECUTION FAILED"}
                    </span>
                    <span className="text-[10px] text-cyber-dim font-bold font-mono">
                      Target endpoint: {targetUrl}
                    </span>
                  </div>
                </div>

                <div className="text-[10px] font-mono font-bold">
                  {simResult === 'success' ? (
                    <span className="text-cyber-red border border-cyber-red/30 bg-cyber-red/5 px-2.5 py-1.5 rounded uppercase">
                      CRITICAL DAMAGE
                    </span>
                  ) : (
                    <span className="text-cyber-dim border border-cyber-border px-2.5 py-1.5 rounded uppercase">
                      Secure
                    </span>
                  )}
                </div>
              </div>

              {simResult === 'success' ? (
                <div className="mt-3 bg-cyber-red/5 border border-cyber-red/20 rounded-lg p-3 text-[11px] font-mono text-cyber-red leading-normal">
                  <span className="font-bold uppercase block mb-1">Impact of this stacked statement:</span>
                  The server database driver accepted multiple queries separated by semicolons within a single transactional execution block. 
                  Executing <code className="bg-cyber-black text-[#ffbd2e] px-1 py-0.25 rounded font-mono font-bold">DROP TABLE users</code> directly wiped out user table definitions, causing permanent data loss and system failure.
                </div>
              ) : (
                <div className="mt-3 bg-cyber-green/5 border border-cyber-green/20 rounded-lg p-3 text-[11px] font-mono text-cyber-dim leading-normal">
                  <span className="font-bold uppercase text-cyber-green block mb-1">Protection Mechanism:</span>
                  Modern database drivers, such as PHP PDO or Node pg, default to disabling stacked queries. This safeguards the host schema by only compiling and running the very first statement before the semicolon, ignoring trailing drop/delete sequences.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Educational Caution Alert */}
      <div className="bg-cyber-red/5 border border-cyber-red/30 rounded-xl p-4 text-xs font-mono leading-relaxed text-[#ff3a3a] flex gap-3 items-start w-full">
        <ShieldAlert className="w-5 h-5 shrink-0 text-cyber-red animate-pulse" />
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
