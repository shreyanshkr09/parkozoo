import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, GitBranch, GitPullRequest, Terminal } from 'lucide-react';

const ISSUE_TEMPLATE = `## Project Proposal: GateFlow Bokaro — Queue-Less Park & Zoo Entry powered by OLake

### Problem Statement
Weekend crowds at Jawaharlal Nehru Biological Park (Sector 4), City Park (Sector 3), and Garga Dam in Bokaro Steel City create long ticket-counter lines (20–35 min waits) for entry passes and ride tickets (Bull Ride, Boat Riding, Rope Ascending, Toy Train).

### Solution
1. **Queue-Less Timed Booking Web App** — ₹20 parks, ₹30 Bokaro Zoo, optional rides add-on, instant scannable QR pass.
2. **Express QR Turnstile Scanner** — Sub-second check-in with duplicate detection.
3. **OLake Lakehouse Pipeline** — Syncs live **Apache Kafka** topics (\`ticket_bookings\`, \`gate_entry_scans\`, \`queue_telemetry\`) and **S3/MinIO** footfall archives into **Apache Iceberg** & **Parquet**.
4. **Operations Command Center** — Live gate load charts, rebalancing alerts, and SQL explorer.
`;

const GIT_COMMANDS = `git remote add origin https://github.com/<YOUR_USERNAME>/gateflow-olake.git
git branch -M main
git push -u origin main`;

const ROADMAP_ISSUES = [
  { title: 'Add mobile camera QR scanning (html5-qrcode)', label: 'GOOD FIRST ISSUE', area: 'FRONTEND' },
  { title: 'Wire optional kafkajs producer when KAFKA_BROKERS is set', label: 'ENHANCEMENT', area: 'BACKEND' },
  { title: 'Add UPI / Razorpay test checkout mode for ₹20/₹30 passes', label: 'FEATURE', area: 'PAYMENTS' },
  { title: 'Add OLake Fusion compaction metrics panel', label: 'DATA ENG', area: 'OLAKE' },
];

export const ContributePage: React.FC = () => {
  const [copied, setCopied] = useState<'issue' | 'git' | null>(null);

  const copyText = (text: string, kind: 'issue' | 'git') => {
    navigator.clipboard.writeText(text);
    setCopied(kind);
    setTimeout(() => setCopied(null), 1800);
  };

  return (
    <div className="py-8 pb-20 space-y-8">
      <div className="border-b border-[#262626] pb-6 space-y-3">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#9A9A9A]">
          <span className="h-1.5 w-1.5 bg-[#C6F61E]" />
          <span>SOCIAL WINTER OF CODE · GITHUB READY</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white">
          PUBLISH &amp; CONTRIBUTE
        </h1>
        <div className="flex flex-wrap gap-3 pt-2">
          <a href="https://www.swoc.in/projects" target="_blank" rel="noreferrer" className="btn-lime inline-flex items-center gap-1.5 px-4 py-2.5 text-[11px]">
            SWOC PROJECTS <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a href="https://github.com/datazip-inc/olake-go" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 border border-[#303030] px-4 py-2.5 font-mono text-[11px] uppercase text-white hover:border-[#C6F61E]">
            OLAKE GO REPO <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a href="https://olake.io/docs" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 border border-[#303030] px-4 py-2.5 font-mono text-[11px] uppercase text-white hover:border-[#C6F61E]">
            OLAKE DOCS <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="surface-card p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs font-bold uppercase text-white flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[#C6F61E]" /> 01 · PUSH TO YOUR GITHUB
          </h2>
          <button
            onClick={() => copyText(GIT_COMMANDS, 'git')}
            className="inline-flex items-center gap-1.5 border border-[#333] px-3 py-1.5 font-mono text-[10px] uppercase text-white hover:border-[#C6F61E] cursor-pointer"
          >
            {copied === 'git' ? <Check className="h-3.5 w-3.5 text-[#C6F61E]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied === 'git' ? 'COPIED' : 'COPY'}
          </button>
        </div>
        <pre className="border border-[#262626] bg-[#0B0B0B] p-4 font-mono text-xs text-[#C6F61E] overflow-x-auto">
          {GIT_COMMANDS}
        </pre>
      </div>

      <div className="surface-card p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs font-bold uppercase text-white flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-[#C6F61E]" /> 02 · GITHUB ISSUE PROPOSAL
          </h2>
          <button
            onClick={() => copyText(ISSUE_TEMPLATE, 'issue')}
            className="btn-lime inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] cursor-pointer"
          >
            {copied === 'issue' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied === 'issue' ? 'COPIED' : 'COPY MARKDOWN'}
          </button>
        </div>
        <pre className="border border-[#262626] bg-[#0B0B0B] p-4 font-mono text-xs leading-relaxed text-[#D4D4D4] whitespace-pre-wrap">
          {ISSUE_TEMPLATE}
        </pre>
      </div>

      <div className="border-t border-[#262626]">
        {ROADMAP_ISSUES.map((item) => (
          <div key={item.title} className="border-b border-[#262626] py-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GitPullRequest className="h-4 w-4 text-[#C6F61E] shrink-0" />
              <span className="font-display text-lg font-bold text-white">{item.title}</span>
            </div>
            <div className="flex items-center gap-2 font-mono text-[10px]">
              <span className="border border-[#333] px-2 py-0.5 text-[#9A9A9A]">{item.area}</span>
              <span className="bg-[#C6F61E] px-2 py-0.5 font-bold text-[#0E0E0E]">{item.label}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
