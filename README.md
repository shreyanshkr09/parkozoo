# GateFlow — Queue-Less Zoo & Park Entry powered by OLake

> Eliminate ticket-counter congestion at zoos, wildlife parks, and botanical reserves using **smart timed entry passes**, **sub-second QR turnstiles**, and a real-time **OLake (Kafka + S3 → Apache Iceberg & Parquet)** lakehouse pipeline.

Built as an open-source showcase project for **Social Winter of Code (SWoC)**.

---

## Architecture

```mermaid
flowchart LR
  A["Visitor Web App<br/>Timed Booking & QR Pass"] --> B["Apache Kafka<br/>strict_cdc Topics"]
  C["Express Gate Scanner<br/>Sub-second Verification"] --> B
  D["S3 / MinIO Raw Bucket<br/>Historical Footfall Parquet"] --> E["OLake Go Engine<br/>Normalize & Dedup Upsert"]
  B --> E
  E --> F["Apache Iceberg & Parquet<br/>ACID Snapshots + Time Travel"]
  F --> G["Operations Dashboard<br/>Live Charts & SQL Explorer"]
```

### Key Features
- **Smart Timed-Entry Booking (`Book Pass`)** — Congestion-aware hourly slots (`LOW` / `MODERATE` / `HIGH`), automatic fastest-gate routing, off-peak discounts, and instant scannable **QR code passes** (with PNG download & print support).
- **Staff Turnstile Console (`Gate Scanner`)** — Validate passes in `<1s`, detect duplicate/invalid tickets, emit real-time check-in upserts to Kafka, and dynamically reduce gate wait times.
- **Live Operations Command Center (`Operations`)** — Interactive Recharts wait-time & gate-load analytics, rush-hour wave simulator, smart gate rebalancing recommendations, and an embedded **Lakehouse SQL Explorer**.
- **OLake Pipeline Studio (`OLake Pipeline`)** — Full interactive workbench:
  - Toggle destination writers between **`ICEBERG`** and **`PARQUET`**
  - Trigger syncs with real step-by-step execution logs (`CHECK → DISCOVER → READ → NORMALIZE → COMMIT`)
  - Stage new batch files in the **S3/MinIO** source bucket
  - Inspect **Apache Iceberg snapshots** with metadata paths & Parquet partition files
  - **Download real binary `.parquet` files**, `.csv`, and `.json` exports generated via `hyparquet-writer`
  - Browse & copy exact production **OLake Go JSON configs** and DuckDB SQL verification queries
- **SWoC Contributor Hub (`SWoC Hub`)** — Copy-ready GitHub issue proposal, push commands, and starter issues.

---

## Quick Start (Zero-Docker Local Mode)

Requires **Node.js 18+**. Everything runs locally right out of the box, including real binary `.parquet` and Iceberg v2 metadata generation under `warehouse/`.

```bash
npm install
npm run dev
```

Open **http://localhost:5173** (API runs on **http://localhost:4000**).

### Production Build
```bash
npm run build
npm start
```

---

## Full Production Lakehouse Stack (Docker + OLake Go)

To spin up real **Apache Kafka (KRaft)**, **MinIO (S3)**, **Apache Iceberg REST Catalog**, and **OLake Go** runners:

```bash
docker compose up -d
```

Then execute an OLake sync from Kafka & S3 into Iceberg (or Parquet):

```powershell
# PowerShell
.\olake\scripts\run_olake_sync.ps1 -Writer iceberg -Source all
.\olake\scripts\run_olake_sync.ps1 -Writer parquet -Source all
```

```bash
# Bash
chmod +x olake/scripts/run_olake_sync.sh
./olake/scripts/run_olake_sync.sh iceberg all
```

Verify synced Iceberg tables with DuckDB:
```bash
duckdb -c ".read olake/verify_iceberg.sql"
```

---

## Project Structure

```
├── src/                        # React 19 + TypeScript + Tailwind v4 frontend
│   └── components/             # Overview, BookPass, GateScanner, Operations, Pipeline, Contribute
├── server/                     # Express REST API + persistent store + Parquet/Iceberg writer
├── olake/                      # Real OLake Go configs (Kafka, S3, Iceberg REST, Parquet S3)
│   ├── kafka/                  # source.json & selected_streams.json (strict_cdc + dedup keys)
│   ├── s3/                     # source.json & selected_streams.json
│   ├── destinations/           # iceberg-rest.json & parquet-s3.json
│   ├── scripts/                # PowerShell & Bash sync runner scripts
│   └── verify_iceberg.sql      # DuckDB inspection queries
├── docker-compose.yml          # Kafka + MinIO + Iceberg REST + OLake Go runners
├── .github/ISSUE_TEMPLATE/     # Ready-made SWoC issue templates
└── CONTRIBUTING.md             # Contributor workflow guide
```

---

## Publishing to Your GitHub Account

```bash
git remote add origin https://github.com/<YOUR_USERNAME>/gateflow-olake.git
git branch -M main
git push -u origin main
```

---

## License
MIT
