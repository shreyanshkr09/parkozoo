import net from 'node:net';
import { probeSupabase } from './supabaseClient.js';

export interface ConnectorStatus {
  mode: 'LOCAL_ENGINE' | 'SUPABASE_CLOUD' | 'LIVE_DOCKER';
  supabase: {
    configured: boolean;
    reachable: boolean;
    url: string;
  };
  kafka: {
    configured: boolean;
    brokers: string;
    reachable: boolean;
  };
  s3: {
    configured: boolean;
    endpoint: string;
    bucket: string;
    reachable: boolean;
  };
  icebergRest: {
    configured: boolean;
    url: string;
    reachable: boolean;
  };
}

function checkTcp(host: string, port: number, timeoutMs = 450): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
    socket.connect(port, host);
  });
}

function parseHostPort(target: string, fallbackPort: number): { host: string; port: number } {
  try {
    const url = target.includes('://') ? new URL(target) : new URL(`http://${target}`);
    return {
      host: url.hostname,
      port: url.port ? Number(url.port) : fallbackPort,
    };
  } catch {
    return { host: '127.0.0.1', port: fallbackPort };
  }
}

export async function probeConnectors(): Promise<ConnectorStatus> {
  const kafkaBrokers = process.env.KAFKA_BROKERS || '';
  const s3Endpoint = process.env.S3_ENDPOINT || '';
  const s3Bucket = process.env.S3_BUCKET || 'gateflow-raw';
  const icebergUrl = process.env.ICEBERG_REST_URL || '';

  const kafkaTarget = kafkaBrokers ? parseHostPort(kafkaBrokers.split(',')[0], 9092) : null;
  const s3Target = s3Endpoint ? parseHostPort(s3Endpoint, 9000) : null;
  const icebergTarget = icebergUrl ? parseHostPort(icebergUrl, 8181) : null;

  const [kafkaOk, s3Ok, icebergOk, supabase] = await Promise.all([
    kafkaTarget ? checkTcp(kafkaTarget.host, kafkaTarget.port) : Promise.resolve(false),
    s3Target ? checkTcp(s3Target.host, s3Target.port) : Promise.resolve(false),
    icebergTarget ? checkTcp(icebergTarget.host, icebergTarget.port) : Promise.resolve(false),
    probeSupabase(),
  ]);

  const anyDocker = kafkaOk || s3Ok || icebergOk;
  return {
    mode: anyDocker ? 'LIVE_DOCKER' : supabase.reachable ? 'SUPABASE_CLOUD' : 'LOCAL_ENGINE',
    supabase,
    kafka: {
      configured: Boolean(kafkaBrokers),
      brokers: kafkaBrokers || 'kafka:9092 (local WAL buffer)',
      reachable: kafkaOk,
    },
    s3: {
      configured: Boolean(s3Endpoint),
      endpoint: s3Endpoint || 'local://warehouse (MinIO ready)',
      bucket: s3Bucket,
      reachable: s3Ok,
    },
    icebergRest: {
      configured: Boolean(icebergUrl),
      url: icebergUrl || 'http://localhost:8181 (local v2 metadata)',
      reachable: icebergOk,
    },
  };
}
