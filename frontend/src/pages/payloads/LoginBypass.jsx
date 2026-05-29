import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldAlert } from 'lucide-react';

export default function LoginBypassPayloads() {
  return (
    <div className="space-y-10 select-none w-full max-w-5xl mx-auto">
      {/* Back Link */}
      <div className="flex items-center justify-between">
        <Link to="/payload-library" className="inline-flex items-center gap-2 text-xs font-mono text-cyber-dim hover:text-cyber-blue transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />
          back to payload library dashboard
        </Link>
        <span className="text-[10px] font-mono text-cyber-dim">MODULE: AUTH_BYPASS_v1.0</span>
      </div>

      {/* Header Info */}
      <div className="flex flex-col gap-2 border-b border-cyber-border/40 pb-6 w-full relative">
        <div className="absolute -top-4 right-0 w-24 h-24 bg-cyber-blue/10 blur-[40px] rounded-full pointer-events-none" />
        <span className="text-xs font-mono font-bold text-cyber-blue tracking-[4px] uppercase flex items-center gap-2">
          <Lock className="w-4.5 h-4.5 text-cyber-blue" />
          MODULE 02 — LOGIN BYPASS EXPLOiTS
        </span>
        <h1 className="text-3xl font-extrabold text-cyber-title tracking-wide uppercase">
          Login Bypass <span className="text-cyber-blue">Payloads</span>
        </h1>
        <p className="text-cyber-dim text-sm text-justify leading-relaxed">
          Specialized authentication breakout sequences designed to strip password logic validation entirely. Explore standard syntax breakout methods once threat intelligence catalogs are updated.
        </p>
      </div>

      {/* Empty State / Construction Card */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-12 text-center flex flex-col items-center justify-center gap-5 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-cyber-blue scale-x-50 opacity-40" />
        <div className="w-14 h-14 rounded-full bg-cyber-blue/10 text-cyber-blue flex items-center justify-center animate-pulse">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div className="space-y-2 max-w-md">
          <h2 className="text-lg font-bold font-sans text-cyber-title uppercase tracking-wider">
            ⚡ Exploits Database Offline
          </h2>
          <p className="text-sm text-cyber-dim leading-relaxed">
            This dictionary sector is currently empty. Threat intelligence pipelines are currently cataloging vetted authentication bypass strings. Check back soon for active payloads.
          </p>
        </div>
      </div>
    </div>
  );
}
