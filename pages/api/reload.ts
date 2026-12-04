import type { NextApiRequest, NextApiResponse } from 'next';
import { exec } from 'child_process';

/**
 * Reload endpoint – re‑runs the ingestion script and forces the server to
 * refresh its in‑memory vector store. In a simple dev setup we just exit the
 * process; a process manager (pm2, systemd, etc.) will restart it automatically.
 *
 * If you have a global Chroma collection instance you can import a reset
 * function instead of exiting.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  exec('npm run ingest', (error, stdout, stderr) => {
    if (error) {
      console.error('Ingestion error:', error);
      return res.status(500).json({ error: 'Ingestion failed' });
    }
    console.log('Ingestion output:', stdout);
    // In development we simply exit; the process manager will restart.
    // This guarantees a fresh load of the updated Chroma collection.
    if (process.env.NODE_ENV !== 'production') {
      // Give the response a moment to be sent before exiting.
      res.status(200).json({ message: 'Reload triggered' });
      // Delay exit to ensure response is flushed.
      setTimeout(() => process.exit(0), 100);
    } else {
      // In production you might want a different strategy (e.g., cache reset).
      res.status(200).json({ message: 'Reload completed' });
    }
  });
}
