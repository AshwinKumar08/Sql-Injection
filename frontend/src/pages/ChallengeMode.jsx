import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Target, Shield, Zap, Lock, CheckCircle2, ChevronRight, Terminal, RefreshCw, AlertTriangle } from 'lucide-react';

const initialChallenges = [
  {
    id: 1,
    num: 'CHALLENGE_01',
    title: 'The Escape Artist',
    difficulty: 'Easy',
    xp: 500,
    solved: true,
    desc: 'Break out of a standard single-quoted text filter in a query to display all system records.',
    hints: 'Inject a logic tautology like OR \'1\'=\'1 to force a true evaluation.',
    sandboxLink: '/classic-injection'
  },
  {
    id: 2,
    num: 'CHALLENGE_02',
    title: 'Admin Breakout',
    difficulty: 'Easy',
    xp: 750,
    solved: true,
    desc: 'Bypass authorization verification to authenticate as the "admin" user without knowing the password.',
    hints: 'Use a comment indicator like -- or # immediately after the admin username to strip the password clause.',
    sandboxLink: '/login-bypass'
  },
  {
    id: 3,
    num: 'CHALLENGE_03',
    title: 'The UNION Leak',
    difficulty: 'Medium',
    xp: 1200,
    solved: false,
    locked: false,
    desc: 'Perform a secondary data dump. Extract sensitive password hashes from the credentials table into a product list.',
    hints: 'Verify column counts first, then append a UNION SELECT statement matching target types.',
    sandboxLink: '/union-attack'
  },
  {
    id: 4,
    num: 'CHALLENGE_04',
    title: 'The Blind Inquirer',
    difficulty: 'Medium',
    xp: 1500,
    solved: false,
    locked: true,
    desc: 'Extract database schema parameters where no error output is visible. Use boolean True/False logic checks.',
    hints: 'Inject boolean logical constraints and monitor changes in output responses.',
    sandboxLink: '/blind-injection'
  },
  {
    id: 5,
    num: 'CHALLENGE_05',
    title: 'Stacked Destruction',
    difficulty: 'Hard',
    xp: 2000,
    solved: false,
    locked: true,
    desc: 'Execute stacked administrative commands Separation by semicolons to drop secondary database records.',
    hints: 'Break the query string, append a semicolon separator, and write your secondary command.',
    sandboxLink: '/drop-table-attack'
  },
  {
    id: 6,
    num: 'CHALLENGE_06',
    title: 'Bypass the Wall',
    difficulty: 'Expert',
    xp: 3000,
    solved: false,
    locked: true,
    desc: 'Evade signature-based intrusion filters that restrict space characters and standard tautology syntax.',
    hints: 'Use nested parentheses or alternative tautology expressions to break string match signatures.',
    sandboxLink: '/comment-attack'
  }
];

export default function ChallengeMode() {
  const [challenges, setChallenges] = useState(initialChallenges);
  const [activeChallenge, setActiveChallenge] = useState(null);
  const [answerInput, setAnswerInput] = useState('');
  const [feedback, setFeedback] = useState(null);

  // Quick Reset
  const handleReset = () => {
    setChallenges(initialChallenges);
    setActiveChallenge(null);
    setFeedback(null);
    setAnswerInput('');
  };

  // Submit Simulated Code Answer
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!activeChallenge) return;

    const correctAnswers = {
      3: ["union", "select", "password"],
    };

    const inputLower = answerInput.toLowerCase();
    const keywords = correctAnswers[activeChallenge.id] || [];
    const isCorrect = keywords.every(kw => inputLower.includes(kw)) && answerInput.includes("'");

    if (isCorrect) {
      setFeedback({ status: 'success', text: 'CORRECT! Challenge solved! You earned XP!' });
      setChallenges(prev => prev.map(c => {
        if (c.id === activeChallenge.id) {
          return { ...c, solved: true };
        }
        // Unlock next challenge
        if (c.id === activeChallenge.id + 1) {
          return { ...c, locked: false };
        }
        return c;
      }));
    } else {
      setFeedback({ status: 'error', text: 'INCORRECT PAYLOAD! The query failed to escape columns or extract data. Double-check your UNION columns!' });
    }
  };

  const solvedCount = challenges.filter(c => c.solved).length;
  const totalXp = challenges.filter(c => c.solved).reduce((acc, c) => acc + c.xp, 0);

  return (
    <div className="space-y-10 select-none w-full max-w-5xl mx-auto">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-cyber-border/40 pb-6 w-full relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#ffbc2e]/5 blur-[50px] rounded-full pointer-events-none" />
        <div>
          <span className="text-xs font-mono font-bold text-[#ffbc2e] tracking-[4px] uppercase flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#ffbc2e]" />
            COMPETITIVE SECURITY LABORATORY
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-cyber-title tracking-wide uppercase mt-1">
            🏆 Challenge <span className="text-[#ffbc2e]">Mode</span>
          </h1>
          <p className="text-cyber-dim text-sm text-justify leading-relaxed mt-1">
            Complete active security penetration vectors, bypass logical database validators, and earn XP. Solve sequential modules to unlock expert scenarios!
          </p>
        </div>
        
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 bg-cyber-card border border-cyber-border hover:border-cyber-red text-cyber-dim hover:text-cyber-red text-xs font-mono px-3.5 py-2 rounded-lg transition-all cursor-pointer select-none"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          RESET PROGRESS
        </button>
      </div>

      {/* PLAYER STATS CARD */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 relative overflow-hidden shadow-lg grid grid-cols-1 md:grid-cols-4 gap-6">
        <span className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#ffbc2e] to-transparent" />
        
        <div className="md:col-span-1 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-cyber-border/40 pb-4 md:pb-0">
          <Shield className="w-10 h-10 text-[#ffbc2e] animate-pulse mb-2" />
          <span className="text-[10px] font-mono text-cyber-dim uppercase tracking-wider">CURRENT RANK</span>
          <h3 className="text-base font-extrabold text-cyber-title tracking-widest uppercase mt-0.5">
            {totalXp >= 3000 ? 'SEC_OFFICER' : totalXp >= 1200 ? 'SEC_ASSOCIATE' : 'NOVICE_PROBE'}
          </h3>
        </div>

        <div className="md:col-span-2 space-y-2 flex flex-col justify-center border-b md:border-b-0 md:border-r border-cyber-border/40 pb-4 md:pb-0 md:px-6">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-cyber-dim">XP PROGRESSION:</span>
            <span className="text-cyber-title font-bold">{totalXp} / 9,450 XP</span>
          </div>
          {/* Progress Bar */}
          <div className="w-full h-3 bg-cyber-pre border border-cyber-border rounded-full overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-[#ffbc2e] to-cyber-blue rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(255,188,46,0.3)]"
              style={{ width: `${(totalXp / 9450) * 100}%` }}
            />
          </div>
        </div>

        <div className="md:col-span-1 flex flex-col items-center justify-center">
          <Zap className="w-8 h-8 text-cyber-blue-light mb-1" />
          <span className="text-[10px] font-mono text-cyber-dim uppercase tracking-wider">COMPLETED RATIO</span>
          <h3 className="text-2xl font-extrabold text-cyber-title mt-0.5">
            {solvedCount} <span className="text-xs text-cyber-dim">/ {challenges.length}</span>
          </h3>
        </div>
      </div>

      {/* CHALLENGES GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {challenges.map((c) => {
          const isSelected = activeChallenge?.id === c.id;
          
          let cardStyle = "bg-cyber-card border-cyber-border";
          if (c.solved) cardStyle = "bg-[#00e676]/[0.02] border-[#00e676]/30 hover:border-[#00e676]/50";
          else if (c.locked) cardStyle = "bg-cyber-card/40 border-cyber-border/30 opacity-60";
          else if (isSelected) cardStyle = "bg-[#ffbc2e]/[0.03] border-[#ffbc2e] shadow-[0_8px_30px_rgba(255,188,46,0.06)]";
          else cardStyle = "bg-cyber-card border-cyber-border hover:border-[#ffbc2e]/50 cursor-pointer";

          return (
            <div
              key={c.id}
              onClick={() => {
                if (!c.locked && !c.solved) {
                  setActiveChallenge(c);
                  setFeedback(null);
                  setAnswerInput('');
                }
              }}
              className={`group border rounded-xl p-5 flex flex-col justify-between gap-4 transition-all duration-300 relative overflow-hidden ${
                !c.locked && !c.solved ? 'cursor-pointer hover:-translate-y-1' : ''
              } ${cardStyle}`}
            >
              {/* Visual Top Status Indicator */}
              <span className={`absolute top-0 left-0 right-0 h-[3px] scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ${
                c.solved ? 'bg-[#00e676]' : c.locked ? 'bg-cyber-dim/30' : 'bg-[#ffbc2e]'
              }`} />

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-mono font-bold text-cyber-dim">{c.num}</span>
                  {c.solved ? (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-[#00e676] bg-[#00e676]/10 border border-[#00e676]/30 px-2 py-0.5 rounded tracking-widest uppercase">
                      <CheckCircle2 className="w-3 h-3" /> Solved
                    </span>
                  ) : c.locked ? (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-cyber-dim bg-cyber-pre border border-cyber-border/50 px-2 py-0.5 rounded tracking-widest uppercase">
                      <Lock className="w-2.5 h-2.5" /> Locked
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-[#ffbc2e] bg-[#ffbc2e]/10 border border-[#ffbc2e]/30 px-2 py-0.5 rounded tracking-widest uppercase">
                      Active
                    </span>
                  )}
                </div>

                <h3 className={`font-sans font-bold text-base tracking-wide transition-colors ${
                  c.solved ? 'text-[#00e676]' : 'text-cyber-title group-hover:text-[#ffbc2e]-light'
                }`}>
                  {c.title}
                </h3>
                
                <p className="text-xs text-cyber-dim text-justify leading-relaxed line-clamp-3">
                  {c.desc}
                </p>
              </div>

              <div className="pt-4 border-t border-cyber-border/30 flex justify-between items-center text-xs font-mono">
                <span className="text-cyber-dim">Award: <strong className="text-cyber-title">+{c.xp} XP</strong></span>
                <span className={`font-bold ${
                  c.difficulty === 'Easy' ? 'text-cyber-green' : c.difficulty === 'Medium' ? 'text-cyber-blue-light' : 'text-[#ffbc2e]'
                }`}>
                  {c.difficulty}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ACTIVE MODULE SIMULATED TESTING terminal WORKSPACE */}
      {activeChallenge && (
        <div className="cyber-animated-border-frame shadow-2xl mt-4">
          <div className="cyber-animated-border-beam" />
          <div className="bg-cyber-card relative z-10 rounded-[11px] p-6 space-y-5">
            <div className="flex justify-between items-center border-b border-cyber-border/40 pb-4">
              <div className="flex items-center gap-2">
                <Terminal className="w-5 h-5 text-[#ffbc2e] animate-pulse" />
                <h3 className="font-sans font-bold text-base text-cyber-title uppercase tracking-widest">
                  Target Vector: {activeChallenge.title}
                </h3>
              </div>
              <button
                onClick={() => setActiveChallenge(null)}
                className="text-xs font-mono text-cyber-dim hover:text-cyber-red transition-all cursor-pointer"
              >
                CLOSE SIMULATOR
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Challenge Explainer */}
              <div className="md:col-span-2 space-y-4">
                <div className="bg-cyber-pre border border-cyber-border rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-bold font-mono text-cyber-dim uppercase tracking-wider">
                    MISSION OBJECTIVE:
                  </h4>
                  <p className="text-xs text-cyber-text leading-relaxed text-justify">
                    {activeChallenge.desc}
                  </p>
                </div>

                <div className="bg-cyber-pre border border-cyber-border rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-bold font-mono text-[#ffbc2e] uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" /> SEC_ADVISORY HINT:
                  </h4>
                  <p className="text-xs text-cyber-dim leading-relaxed italic">
                    {activeChallenge.hints}
                  </p>
                </div>
              </div>

              {/* Submit Answer Input Form */}
              <form onSubmit={handleSubmit} className="md:col-span-1 bg-cyber-pre border border-cyber-border rounded-xl p-4 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold font-mono text-cyber-dim uppercase tracking-wider block">
                    Penetration SQL Payload:
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ' UNION SELECT ..."
                    value={answerInput}
                    onChange={(e) => setAnswerInput(e.target.value)}
                    className="w-full bg-cyber-input border border-cyber-border focus:border-[#ffbc2e] text-cyber-text font-mono text-xs px-3 py-2 rounded-lg outline-none transition-all"
                  />
                  <span className="text-[9px] font-mono text-cyber-dim block">
                    Write your exploit string here to dump records.
                  </span>
                </div>

                <div className="space-y-3">
                  <button
                    type="submit"
                    className="w-full bg-[#ffbc2e] hover:bg-[#ffa000] text-black px-4 py-2.5 rounded-lg text-xs font-bold font-mono uppercase tracking-widest transition-all cursor-pointer text-center"
                  >
                    EXPLOIT TARGET
                  </button>
                  <Link
                    to={activeChallenge.sandboxLink}
                    className="w-full bg-cyber-card border border-cyber-border hover:border-cyber-blue text-cyber-title px-4 py-2 rounded-lg text-xs font-bold font-mono uppercase tracking-widest transition-all cursor-pointer text-center block"
                  >
                    LAUNCH INTERACTIVE SIMULATOR
                  </Link>
                </div>
              </form>
            </div>

            {/* Simulated feedback indicators */}
            {feedback && (
              <div className={`p-4 rounded-xl border text-xs leading-relaxed font-semibold flex items-center gap-2 ${
                feedback.status === 'success' ? 'bg-[#00e676]/5 border-[#00e676] text-[#00e676]' : 'bg-cyber-red/5 border-cyber-red/50 text-cyber-red'
              }`}>
                <CheckCircle2 className="w-4.5 h-4.5 shrink-0" />
                <span>{feedback.text}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
