#!/usr/bin/env bash
set -euo pipefail

WRITER="${1:-iceberg}"
SOURCE="${2:-all}"
DEST_FILE="iceberg-rest.json"
if [[ "$WRITER" == "parquet" ]]; then
  DEST_FILE="parquet-s3.json"
fi

echo "Running OLake sync | Source: $SOURCE | Writer: $WRITER ($DEST_FILE)"

if [[ "$SOURCE" == "all" || "$SOURCE" == "kafka" ]]; then
  docker run --rm --network gateflow_default \
    -v "$PWD/olake/kafka:/mnt/source:ro" \
    -v "$PWD/olake/destinations:/mnt/dest:ro" \
    -v "olake_kafka_state:/mnt/state" \
    olakego/source-kafka:latest sync \
    --config /mnt/source/source.json \
    --catalog /mnt/source/selected_streams.json \
    --destination "/mnt/dest/$DEST_FILE" \
    --state /mnt/state/state.json
fi

if [[ "$SOURCE" == "all" || "$SOURCE" == "s3" ]]; then
  docker run --rm --network gateflow_default \
    -v "$PWD/olake/s3:/mnt/source:ro" \
    -v "$PWD/olake/destinations:/mnt/dest:ro" \
    -v "olake_s3_state:/mnt/state" \
    olakego/source-s3:latest sync \
    --config /mnt/source/source.json \
    --catalog /mnt/source/selected_streams.json \
    --destination "/mnt/dest/$DEST_FILE" \
    --state /mnt/state/state.json
fi

echo "OLake sync complete."
