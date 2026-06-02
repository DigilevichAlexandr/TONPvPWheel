import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootEnv = join(__dirname, '../../.env');
if (existsSync(rootEnv)) {
  for (const line of readFileSync(rootEnv, 'utf8').split('\n')) {
    const m = line.match(/^NEXT_PUBLIC_(\w+)=(.*)$/);
    if (m && !process.env[`NEXT_PUBLIC_${m[1]}`]) {
      process.env[`NEXT_PUBLIC_${m[1]}`] = m[2].trim();
    }
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@tonpvp/shared'],
  output: 'standalone',
};

export default nextConfig;
