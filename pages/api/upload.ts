import type { NextApiRequest, NextApiResponse } from 'next';
import { writeFileSync } from 'fs';
import { join } from 'path';
import { exec } from 'child_process';

/**
 * API route to receive a PDF file (as a base64 data URL) and trigger the ingestion process.
 * The request body must be JSON with the shape:
 *   { name: string, data: string }
 * where `data` is a DataURL like "data:application/pdf;base64,....".
 */
export const config = {
  api: {
    // Keep the default body parser (JSON) – we are not handling multipart/form-data here.
    bodyParser: true,
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { name, data } = req.body as { name?: string; data?: string };
  if (!name || !data) {
    return res.status(400).json({ error: 'Missing file name or data' });
  }

  try {
    // Strip possible data URL prefix
    const base64 = data.replace(/^data:application\/pdf;base64,/, '');
    const buffer = Buffer.from(base64, 'base64');
    const docsDir = join(process.cwd(), 'docs');
    const filePath = join(docsDir, name);
    writeFileSync(filePath, buffer);
    console.log(`Saved uploaded PDF to ${filePath}`);
  } catch (err) {
    console.error('Error saving uploaded file:', err);
    return res.status(500).json({ error: 'Failed to save file' });
  }

  // Run the ingestion script defined in package.json (npm run ingest)
  try {
    await new Promise((resolve, reject) => {
      exec('npm run ingest', (error, stdout, stderr) => {
        if (error) {
          console.error('Ingestion error:', stderr);
          reject(error);
          return;
        }
        console.log('Ingestion output:', stdout);
        resolve(undefined);
      });
    });
    return res.status(200).json({ message: 'Upload and ingestion successful' });
  } catch (err) {
    console.error('Ingestion failed:', err);
    return res.status(500).json({ error: 'Ingestion failed' });
  }
}
