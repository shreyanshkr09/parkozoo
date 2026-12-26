# Contributing to GateFlow Bokaro

Thank you for contributing to **GateFlow**! We welcome pull requests covering UI enhancements, QR scanning, live Kafka/S3 integrations, **OLake Go** pipelines, and **Apache Iceberg / Parquet** analytics.

## Workflow
1. Comment on an open issue (or open a new one using our template) to get assigned.
2. Fork the repository and clone your fork:
   ```bash
   git clone https://github.com/<YOUR_USERNAME>/gateflow-olake.git
   cd gateflow-olake
   ```
3. Create a descriptive branch:
   ```bash
   git checkout -b feat/short-description
   ```
4. Install dependencies and start dev servers:
   ```bash
   npm install
   npm run dev
   ```
5. Ensure types and build pass before pushing:
   ```bash
   npm run typecheck
   npm run build
   ```
6. Open a Pull Request linking the issue (`Closes #<number>`).

## Great First Contribution Ideas
- Mobile camera QR code scanning (`html5-qrcode`) on `GateScannerPage`
- Optional `kafkajs` producer wiring when `KAFKA_BROKERS` env var is present
- **OLake Fusion** compaction metrics visualization in `PipelinePage`
- Predictive 7-day peak demand chart driven by `historical_footfall` Parquet files
