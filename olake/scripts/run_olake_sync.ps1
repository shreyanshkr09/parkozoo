param(
  [ValidateSet("iceberg", "parquet")]
  [string]$Writer = "iceberg",
  [ValidateSet("all", "kafka", "s3")]
  [string]$Source = "all"
)

$destFile = if ($Writer -eq "iceberg") { "iceberg-rest.json" } else { "parquet-s3.json" }
Write-Host "Running OLake sync | Source: $Source | Writer: $Writer ($destFile)" -ForegroundColor Green

if ($Source -eq "all" -or $Source -eq "kafka") {
  Write-Host "`n[1/2] Checking & syncing Kafka topics via olakego/source-kafka..." -ForegroundColor Cyan
  docker run --rm --network gateflow_default `
    -v "${PWD}/olake/kafka:/mnt/source:ro" `
    -v "${PWD}/olake/destinations:/mnt/dest:ro" `
    -v "olake_kafka_state:/mnt/state" `
    olakego/source-kafka:latest sync `
    --config /mnt/source/source.json `
    --catalog /mnt/source/selected_streams.json `
    --destination "/mnt/dest/$destFile" `
    --state /mnt/state/state.json
}

if ($Source -eq "all" -or $Source -eq "s3") {
  Write-Host "`n[2/2] Checking & syncing S3 Parquet archives via olakego/source-s3..." -ForegroundColor Cyan
  docker run --rm --network gateflow_default `
    -v "${PWD}/olake/s3:/mnt/source:ro" `
    -v "${PWD}/olake/destinations:/mnt/dest:ro" `
    -v "olake_s3_state:/mnt/state" `
    olakego/source-s3:latest sync `
    --config /mnt/source/source.json `
    --catalog /mnt/source/selected_streams.json `
    --destination "/mnt/dest/$destFile" `
    --state /mnt/state/state.json
}

Write-Host "`nOLake sync completed!" -ForegroundColor Green
