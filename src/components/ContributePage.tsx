import React, { useState } from 'react';
import { ArrowRight, Check, Copy, GitBranch, GitPullRequest, Sparkles, Terminal } from 'lucide-react';

const ISSUE_TEMPLATE = `## Feature Proposal: GateFlow Bokaro — Queue-Less Park & Zoo Entry powered by OLake

### Problem Statement
Weekend crowds at Jawaharlal Nehru Biological Park (Sector 4), City Park (Sector 3), Garga Dam, and Surya Surovar Park (Sector 1, near Judge Colony & Camp 2) in Bokaro Steel City create long ticket-counter lines for entry passes and ride tickets (Bull Ride, Boat Riding, Rope Ascending, Toy Train).

### Solution
1. **Queue-Less Timed Booking Web App** — ₹20 parks, ₹30 Bokaro Zoo, optional rides add-on, instant scannable QR pass.
2. **Express QR Turnstile Scanner** — Sub-second check-in with duplicate detection.
3. **OLake Lakehouse Pipeline** — Syncs live **Apache Kafka** topics and **S3/MinIO** footfall archives into **Apache Iceberg** & **Parquet**.
4. **Operations Command Center** — Live gate load charts, rebalancing alerts, and SQL explorer.
`;

const GIT_COMMANDS = `git remote add origin https://github.com/<YOUR_USERNAME>/gateflow-olake.git
git branch -M main
git push -u origin main`;

const ROADMAP_ISSUES = [
  { title: 'Add mobile camera QR scanning (html5-qrcode)', label: 'Good First Issue', area: 'Frontend' },
  { title: 'Wire optional kafkajs producer when KAFKA_BROKERS is set', label: 'Enhancement', area: 'Backend' },
  { title: 'Add UPI / Razorpay demo checkout for ₹20/₹30 passes', label: 'Feature', area: 'Payments' },
  { title: 'Add OLake Fusion compaction metrics panel', label: 'Data Eng', area: 'OLake' },
];

export const ContributePage: React.FC = () => {
  const [copied, setCopied] = useState<'issue' | 'git' | null>(null);

  const copyText = (text: string, kind: 'issue' | 'git') => {
    navigator.clipboard.writeText(text);
    setCopied(kind);
    setTimeout(() => setCopied(null), 1800);
  };

  return (
    <div className="pb-20 space-y-6">
      <div className="panel-forest rounded-3xl p-8 sm:p-10 space-y-4 shadow-xl">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-[#A8F542]">
          <Sparkles className="h-3.5 w-3.5" /> Open-Source Portfolio · GitHub Ready
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold">Publish &amp; Contribute</h1>
        <p className="max-w-2xl text-sm text-emerald-100/80">
          This repository includes production-ready OLake configs, Docker Compose, a comprehensive README, and starter roadmap issues ready for GitHub.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <a href="https://github.com/datazip-inc/olake-go" target="_blank" rel="noreferrer" className="btn-lime-pill inline-flex items-center gap-1.5 px-5 py-2.5 text-xs">
            OLake Go Repo <ArrowRight className="h-3.5 w-3.5" />
          </a>
          <a href="https://olake.io/docs" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/25">
            OLake Docs <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="card-elevated rounded-3xl p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-[#0D2114] flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[#14532D]" /> 1. Push to Your GitHub
          </h2>
          <button
            onClick={() => copyText(GIT_COMMANDS, 'git')}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6DD] bg-[#F8FBF6] px-3.5 py-1.5 text-xs font-semibold hover:bg-[#EAF4DF] cursor-pointer"
          >
            {copied === 'git' ? <Check className="h-3.5 w-3.5 text-[#14532D]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied === 'git' ? 'Copied' : 'Copy'}
          </button>
        </div>
        <pre className="rounded-2xl bg-[#0F2B1A] p-4 font-mono text-xs text-[#A8F542] overflow-x-auto">
          {GIT_COMMANDS}
        </pre>
      </div>

      <div className="card-elevated rounded-3xl p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-[#0D2114] flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-[#14532D]" /> 2. GitHub Feature Issue Template
          </h2>
          <button onClick={() => copyText(ISSUE_TEMPLATE, 'issue')} className="btn-lime-pill inline-flex items-center gap-1.5 px-4 py-1.5 text-xs cursor-pointer">
            {copied === 'issue' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied === 'issue' ? 'Copied!' : 'Copy Markdown'}
          </button>
        </div>
        <pre className="rounded-2xl border border-[#DCE6DD] bg-[#F8FBF6] p-4 font-mono text-xs leading-relaxed text-[#1F3728] whitespace-pre-wrap">
          {ISSUE_TEMPLATE}
        </pre>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {ROADMAP_ISSUES.map((item) => (
          <div key={item.title} className="card-elevated rounded-2xl p-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GitPullRequest className="h-4 w-4 text-[#14532D] shrink-0" />
              <span className="font-bold text-sm text-[#0D2114]">{item.title}</span>
            </div>
            <span className="shrink-0 rounded-full bg-[#DCF7A8] px-2.5 py-0.5 text-[10px] font-bold text-[#143D1D]">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
