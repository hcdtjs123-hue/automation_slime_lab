import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

function requireEnv(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`[config] env "${key}" wajib diisi di .env`);
  return val;
}

export const config = {
  url: process.env.SLIMELAB_URL
    ? `https://${process.env.SLIMELAB_URL}`
    : 'https://popcorn-pos.com/Admin',
  store: requireEnv('SLIMELAB_STORE'),
  nik: requireEnv('SLIMELAB_NIK'),
  password: requireEnv('SLIMELAB_PASSWORD'),

  outputDir: path.resolve(__dirname, '../output/slime_lab'),
  filePrefix: 'slime_lab',
};
