# Parkozoo 🌿

> *Skip the ticket line. Ride smarter. Experience Bokaro's parks & zoo seamlessly.*

**🌐 Live Demo:** **[https://parkozoo.vercel.app](https://parkozoo.vercel.app)** · **Backend:** Supabase PostgreSQL (`ap-south-1`) + Vercel Serverless

A full-stack, queue-less park & zoo ticketing platform for **Bokaro Steel City, Jharkhand** — powered by an **OLake (Apache Kafka + S3 → Apache Iceberg & Parquet)** data lakehouse pipeline to monitor, predict, and relieve weekend entry congestion in real time.

Built as an open-source portfolio project showcasing full-stack architecture and modern data engineering.

![Parkozoo Hero](./public/images/hero-bokaro.jpg)

---

## 📌 The Problem

On weekends, holidays, and winter picnic seasons, families visiting Bokaro's flagship destinations—like **Jawaharlal Nehru Biological Park (Bokaro Zoo)**, **City Park**, and **Garga Dam**—often face severe ticket-counter congestion, unpredictable waiting lines, and separate queues for entry passes and ride tickets.

| Key Challenges | Description |
|---|---|
| ⏳ **Long Ticket Lines** | 20–35+ minute physical waits at cash counters during peak morning hours (10 AM – 12 PM). |
| 👨‍👩‍👧 **Gate Overcrowding** | Main entrances (e.g., Sector 4 Zoo Gate) overload while alternate gates stay underutilized. |
| 🎢 **Separate Ride Queues** | Visitors wait again to buy tickets for **Boat Riding**, **Bull Ride**, **Rope Ascending**, and **Toy Train**. |
| 🙈 **Zero Crowd Visibility** | Families have no live view of current wait times before leaving home. |
| 📊 **No Lakehouse Analytics** | Raw booking & gate logs aren't unified with historical footfall archives for peak-hour planning. |

---

## 💡 Our Solution

**GateFlow Bokaro** replaces crowded paper-ticket counters with **smart timed-entry slots**, **unified entry + ride QR passes**, and **live congestion routing**—all backed by an **OLake** ingestion pipeline syncing real-time **Kafka** events and **S3/MinIO** historical batches into **Apache Iceberg & Parquet**.

### ✨ Key Features

| Target User | Features Provided |
|---|---|
| 🎟️ **Visitors** | Browse Bokaro parks & zoo with real photography, check live slot congestion (`LOW` / `MODERATE` / `HIGH`), reserve **₹20 park / ₹30 zoo** passes, bundle rides (**Boat Riding, Bull Ride, Rope Ascending, Mowgli Express**), and get an instant downloadable/printable **QR pass**. |
| 🛡️ **Gate Staff** | Sub-second **QR Turnstile Scanner** with instant `GRANTED` / `DUPLICATE` / `INVALID` validation, audio chime feedback, latency tracking, and dynamic queue reduction. |
| 📊 **Park Operations** | Live command center featuring wait-time & gate-load charts, **Rush-Hour Wave** & **Smart Rebalance** simulators, automatic gate-routing alerts, and an embedded **Lakehouse SQL Explorer**. |
| 🛠️ **Data Engineers (OLake Studio)** | Interactive **Kafka + S3 → OLake → Iceberg/Parquet** workbench with writer switching (`ICEBERG` / `PARQUET`), live sync logs, S3 batch staging, **Iceberg time-travel snapshots**, real **binary `.parquet` downloads**, and production JSON configs. |

### 🤖 Smart & Automation Features
- Automatic **fastest-gate recommendation** per park zone based on live telemetry
- Off-peak timed-slot discounts (`-5%` to `-15%`) to naturally flatten morning spikes
- Deduplicated **`strict_cdc`** Kafka ingestion using `booking_id` upsert keys
- Real-time **binary Apache Parquet** & **Iceberg v2 metadata** generation on disk

---

## 🎟️ Bokaro Pricing & Rides

| Location | Sector | Adult Entry | Child / Senior | Optional Rides (per guest) |
|---|---|---|---|---|
| **Jawaharlal Nehru Biological Park (Zoo)** | Sector 4 | **₹30** | ₹15 / ₹15 | Boat Riding (₹50) · Bull Ride (₹40) · Mowgli Express (₹20) |
| **City Park** | Sector 3 | **₹20** | ₹10 / ₹10 | Boat Riding (₹50) · Bull Ride (₹40) · Rope Ascending (₹60) |
| **Garga Dam Eco Park** | NH-23 Outskirts | **₹20** | ₹10 / ₹10 | Boat Riding (₹50) · Rope Ascending (₹60) |
| **Surya Surovar Park** | Sector 1 (Near Judge Colony & Camp 2) | **₹20** | ₹10 / ₹10 | Bull Ride (₹40) · Rope Ascending (₹60) · Boat Riding (₹50) · *Open 11:00 AM – 8:00 PM* |

---

## 🧠 What Makes GateFlow Different?

| Existing Counter System | GateFlow Bokaro 🌿 |
|---|---|
| Manual paper ticket lines | Timed QR slots with sub-second turnstile entry |
| Separate counters for rides & entry | Single unified QR pass for entry + optional rides |
| Blind arrivals with no wait visibility | Live gate load percentages & congestion badges |
| Reactive crowd handling | Proactive smart gate rebalancing recommendations |
| Siloed daily logs | Open **OLake → Apache Iceberg & Parquet** lakehouse |

---

## 🏗️ System Architecture

### 1. High-Level Lakehouse Flow
```mermaid
flowchart TD
    V["Visitor Web App<br/>Timed Booking + Ride Add-ons"] -->|Publishes booking event| K[("Apache Kafka<br/>strict_cdc Topics")]
    G["Express QR Gate Scanner<br/>Sub-second Verification"] -->|Publishes scan & wait ping| K
    S[("S3 / MinIO Raw Bucket<br/>Historical Footfall Parquet")] -->|Batch range read| O["OLake Go Engine<br/>Normalize & Dedup Upsert"]
    K -->|Offset-based delta sync| O
    O --> I[("Apache Iceberg & Parquet<br/>ACID Snapshots + Time Travel")]
    I --> D["Operations Dashboard<br/>Live Charts & SQL Explorer"]
```

### 2. Component Architecture
```mermaid
graph LR
    subgraph Frontend ["Client Experience (React 19 + Tailwind v4)"]
        OV["Overview & Destinations"]
        BK["Smart Booking + QR Pass"]
        SC["Staff Gate Scanner"]
        OP["Operations & SQL Explorer"]
        PL["OLake Pipeline Studio"]
    end

    subgraph Backend ["API & Local Lakehouse Engine"]
        API["Node.js / Express REST API"]
        PQ["hyparquet-writer (.parquet & Iceberg v2)"]
        ST["Persistent Store + Kafka/S3 Buffer"]
    end

    subgraph Docker ["Production Lakehouse Stack (docker-compose.yml)"]
        KF["Kafka (KRaft)"]
        MN["MinIO (S3)"]
        OL["OLake Go (source-kafka / source-s3)"]
        IC["Iceberg REST Catalog + DuckDB"]
    end

    OV & BK & SC & OP & PL -->|HTTP/REST| API
    API --> ST
    API --> PQ
    KF & MN --> OL --> IC
```

---

## 🔄 User Flows

### 🎟️ Visitor Flow
```
Visitor Opens GateFlow Bokaro
    ↓
Explores parks, zoo & live wait times (with search & ride filters)
    ↓
Selects location, optional rides (Boat / Bull / Rope / Toy Train) & LOW-load slot
    ↓
Generates scannable QR Pass (PNG download / Print)
    ↓
Event published to Kafka (ticket_bookings)
    ↓
Walks straight through assigned Express QR Gate
```

### 🛡️ Gate Staff Flow
```
Visitor Shows QR Pass at Gate
    ↓
Staff scans code on Turnstile Console
    ↓
Instant validation: GRANTED (<1s) / DUPLICATE / INVALID
    ↓
Emits gate_entry_scans & booking upsert event to Kafka
    ↓
Gate queue length & estimated wait time drop live
```

### 🗄️ OLake Data Engineering Flow
```
Kafka Live Events (bookings, scans, telemetry) + S3 Historical Parquet Files
    ↓
Click "Run OLake Sync" (or run Docker OLake Go CLI)
    ↓
CHECK → DISCOVER → READ → NORMALIZE → DEDUP (booking_id)
    ↓
Writes binary Parquet partition files + Iceberg v2 metadata snapshot
    ↓
Powers Time-Travel inspection, .parquet downloads & DuckDB SQL queries
```

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4 | Responsive UI, bento galleries & filterable park cards |
| **Visuals & QR** | Recharts, Lucide React, `qrcode` | Live congestion charts & scannable QR code passes |
| **Backend API** | Node.js, Express 5, TypeScript | REST API, smart slot routing & rush-hour simulator |
| **Parquet Engine** | `hyparquet-writer` | Real binary `.parquet` & Iceberg v2 metadata output |
| **Streaming & Storage** | Apache Kafka (KRaft), MinIO (S3) | Live CDC event streams & raw historical batch files |
| **Ingestion & Lakehouse** | OLake Go, Apache Iceberg REST, DuckDB | High-throughput open lakehouse ingestion & SQL analytics |

---

## 📸 Visual Preview

| Jawaharlal Nehru Biological Park | City Park (Sector 3) |
|---|---|
| ![J.N. Biological Park](./public/images/jn-zoo.jpg) | ![City Park](./public/images/city-park.jpg) |

| Garga Dam Eco Park | Lake Boating Experience |
|---|---|
| ![Garga Dam](./public/images/garga-dam.jpg) | ![Lake Boating](./public/images/ride-boating.jpg) |

---

## 🚀 Getting Started

### Option 1: Instant Local Mode (Zero Docker Required)

**Prerequisites:** Node.js 18+, npm, Git.

```bash
# Clone the repository
git clone https://github.com/<YOUR_USERNAME>/gateflow-olake.git
cd gateflow-olake

# Install dependencies
npm install

# Run dev servers (Frontend :5173 + API :4000)
npm run dev
```

Or build & serve production bundle on a single port:
```bash
npm run build
npm start
# Open http://localhost:4000
```

### Option 2: Full Docker + OLake Go Lakehouse Stack

```bash
# Start Kafka (KRaft), MinIO (S3), and Apache Iceberg REST Catalog
docker compose up -d

# Run real OLake Go sync (PowerShell)
.\olake\scripts\run_olake_sync.ps1 -Writer iceberg -Source all

# Verify tables with DuckDB
duckdb -c ".read olake/verify_iceberg.sql"
```

---

### Option 3: Public Deployment (Vercel + Supabase)

This repo is pre-configured for **Vercel** (`vercel.json` + serverless `api/index.ts`) and **Supabase PostgreSQL** (`supabase/schema.sql`). See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the 4-step launch guide.

---

## 🔮 Future Scope

- 📷 **Live Camera QR Scanning** (`html5-qrcode`) for mobile turnstile staff
- 💳 **UPI / Razorpay Demo Checkout** for ₹20 / ₹30 passes & ride bundles
- 🤖 **ML-based Peak Footfall Forecasting** trained on S3 `historical_footfall` Parquet files
- 🗣️ **Hindi & English Toggle** for wider accessibility across Bokaro & Jharkhand
- ⚡ **Live `kafkajs` Producer Mode** connecting directly to Docker Kafka when `KAFKA_BROKERS` is set
- 🧹 **OLake Fusion Panel** tracking Iceberg compaction & small-file optimization metrics

---

## 🤝 Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) and `.github/ISSUE_TEMPLATE/feature-request.md` for contribution steps and good first issues.

---

## 👨‍💻 Author

**Shreyansh Kumar** — Creator & Full-Stack Developer  
- GitHub: [github.com/shreyanshkr09](https://github.com/shreyanshkr09)  
- LinkedIn: [linkedin.com/in/shreyansh-kumar-546479381](https://www.linkedin.com/in/shreyansh-kumar-546479381)  

*Inspired by real weekend queues in Bokaro Steel City, Jharkhand.*

## License
MIT

### Image Credits
- **Garga Dam Eco Park (`public/images/garga-dam.jpg`)**: [Garga Dam Bokaro, 2008.jpg](https://commons.wikimedia.org/wiki/File:Garga_Dam_Bokaro,_2008.jpg) by **SuLTan0203**, licensed under **CC BY-SA 3.0** via Wikimedia Commons.
