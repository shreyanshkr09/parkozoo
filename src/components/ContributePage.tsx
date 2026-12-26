import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  GitBranch,
  GitPullRequest,
  Sparkles,
  Terminal,
} from 'lucide-react';

const ISSUE_TEMPLATE = `## Project Proposal: GateFlow — Queue-Less Zoo & Park Entry powered by OLake

### Problem Statement
Zoos, botanical parks, and wildlife reserves suffer from severe weekend ticket-counter congestion, causing 25–45 minute physical queues, frustrated families, and uneven gate utilization.

### Solution
GateFlow combines:
1. **Smart Timed-Entry Web App** – Dynamic slot picker with congestion badges and instant QR code passes.
2. **Express QR Turnstile Scanner** – Sub-second gate verification with duplicate/invalid protection.
3. **OLake Data Lakehouse Pipeline** – Syncs live **Apache Kafka** streams (\`ticket_bookings\`, \`gate_entry_scans\`, \`queue_telemetry\`) and **S3/MinIO** historical footfall Parquet batches into **Apache Iceberg** & **Parquet**.
4. **Live Operations & SQL Explorer** – Real-time gate load charts, rebalancing alerts, and DuckDB-compatible Iceberg analytics.

### Tech Stack
- Frontend: React 19, TypeScript, Tailwind CSS v4, Recharts, QRCode
- Backend: Node.js, Express, hyparquet-writer (real binary \`.parquet\` & Iceberg v2 metadata generation)
- Lakehouse & Docker Stack: Apache Kafka (KRaft), MinIO (S3), Apache Iceberg REST Catalog, OLake Go (\`source-kafka\`, \`source-s3\`), DuckDB

### First Contribution Tasks (Good First Issues)
- [ ] Add live webcam QR scanning support (\`html5-qrcode\`) on the Gate Scanner view
- [ ] Wire real \`kafkajs\` producer option when \`KAFKA_BROKERS\` env var is set
- [ ] Integrate **OLake Fusion** compaction metrics card into Pipeline Studio
- [ ] Add multilingual pass view & WCAG high-contrast kiosk mode
`;

const GIT_COMMANDS = `git remote add origin https://github.com/<YOUR_USERNAME>/gateflow-olake.git
git branch -M main
git push -u origin main`;

const ROADMAP_ISSUES = [
  {
    title: 'Add webcam QR scanning mode for mobile staff devices',
    label: 'good first issue',
    area: 'Frontend',
    desc: 'Let park staff scan visitor QR codes directly using their phone camera in GateScannerPage.',
  },
  {
    title: 'Optional live KafkaJS producer & S3 AWS SDK toggle',
    label: 'enhancement',
    area: 'Backend / OLake',
    desc: 'Publish bookings & scans directly to Docker Kafka when KAFKA_BROKERS env variable is configured.',
  },
  {
    title: 'Add OLake Fusion table maintenance telemetry card',
    label: 'data-engineering',
    area: 'OLake Fusion',
    desc: 'Visualize small-file compaction, snapshot expiration, and Parquet file-size savings.',
  },
  {
    title: 'Predict weekend peak hours from historical S3 footfall',
    label: 'analytics',
    area: 'Iceberg / DuckDB',
    desc: 'Add a 7-day forecasted congestion curve derived from S3 historical_footfall Parquet data.',
  },
];

export const ContributePage: React.FC = () => {
  const [copied, setCopied] = useState<'issue' | 'git' | null>(null);

  const copyText = (text: string, kind: 'issue' | 'git') => {
    navigator.clipboard.writeText(text);
    setCopied(kind);
    setTimeout(() => setCopied(null), 1800);
  };

  return (
    <div className="pb-16 space-y-6">
      <div className="surface-dark rounded-3xl p-7 sm:p-10 text-white space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-200">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Ready for Social Winter of Code (SWoC) &amp; GitHub</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl">Publish &amp; Contribute</h1>
        <p className="max-w-2xl text-sm text-emerald-50/75 leading-relaxed">
          This repository includes production-ready OLake configs, Docker Compose, GitHub issue templates,
          <code className="font-mono text-emerald-300 mx-1">CONTRIBUTING.md</code>, and a clean initial git history.
          Create a repo on your GitHub account, push it, and paste the ready-made SWoC issue proposal below.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <a
            href="https://www.swoc.in/projects"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-semibold text-[#0C1812] hover:bg-emerald-300"
          >
            SWoC Projects <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href="https://github.com/datazip-inc/olake-go"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/10"
          >
            OLake Go Repo <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href="https://olake.io/docs"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/10"
          >
            OLake Docs <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Push to GitHub */}
      <div className="surface-card rounded-3xl p-6 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-emerald-700" />
            <h2 className="text-sm font-semibold text-[#111E17]">1. Push this project to your GitHub account</h2>
          </div>
          <button
            onClick={() => copyText(GIT_COMMANDS, 'git')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE4DC] bg-[#F9FBF9] px-3 py-1.5 text-xs font-medium hover:bg-emerald-50 cursor-pointer"
          >
            {copied === 'git' ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
            {copied === 'git' ? 'Copied' : 'Copy'}
          </button>
        </div>
        <pre className="rounded-2xl bg-[#0C1812] p-4 font-mono text-xs text-emerald-200 overflow-x-auto">
          {GIT_COMMANDS}
        </pre>
      </div>

      {/* Issue Template */}
      <div className="surface-card rounded-3xl p-6 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-emerald-700" />
            <h2 className="text-sm font-semibold text-[#111E17]">2. Ready-to-Post GitHub Issue Proposal</h2>
          </div>
          <button
            onClick={() => copyText(ISSUE_TEMPLATE, 'issue')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#111E17] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0E7C4F] cursor-pointer"
          >
            {copied === 'issue' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
            {copied === 'issue' ? 'Copied!' : 'Copy Issue Markdown'}
          </button>
        </div>
        <pre className="max-h-72 overflow-y-auto slim-scroll rounded-2xl border border-[#E2E8E2] bg-[#F8FAF8] p-4 font-mono text-xs leading-relaxed text-[#22342A] whitespace-pre-wrap">
          {ISSUE_TEMPLATE}
        </pre>
      </div>

      {/* Good First Issues Grid */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-[#111E17] flex items-center gap-2">
          <GitPullRequest className="h-4 w-4 text-emerald-700" />
          3. Suggested Contributor Issues for Your Repo
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {ROADMAP_ISSUES.map((item) => (
            <div key={item.title} className="surface-card rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                  {item.label}
                </span>
                <span className="font-mono text-[11px] text-[#64786C]">{item.area}</span>
              </div>
              <h3 className="text-sm font-semibold text-[#111E17]">{item.title}</h3>
              <p className="text-xs text-[#52655A] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
