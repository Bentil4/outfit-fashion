import { randomBytes } from 'node:crypto';

const TIMESTAMP_BYTES = 6;
const VERSION_7 = 0x70;
const VARIANT_RFC_4122 = 0x80;

export function generateUuidV7(nowMilliseconds: number = Date.now()): string {
  const bytes = randomBytes(16);
  writeTimestamp(bytes, nowMilliseconds);
  bytes[6] = (bytes[6] & 0x0f) | VERSION_7;
  bytes[8] = (bytes[8] & 0x3f) | VARIANT_RFC_4122;
  return formatUuid(bytes.toString('hex'));
}

function writeTimestamp(bytes: Buffer, milliseconds: number): void {
  bytes.writeUIntBE(milliseconds, 0, TIMESTAMP_BYTES);
}

function formatUuid(hex: string): string {
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join('-');
}
