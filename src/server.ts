import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { API_BASE_URL } from './app/api.config';

const serverDistFolder = dirname(fileURLToPath(import.meta.url));
const browserDistFolder = resolve(serverDistFolder, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

app.get('/api/universities', async (req, res) => {
  const country = typeof req.query['countryName'] === 'string'
    ? req.query['countryName'].trim()
    : '';
  if (!country || country.length > 100) {
    res.status(400).json({ message: 'A valid country is required.' });
    return;
  }

  const apiCountry = country === 'UK' ? 'United Kingdom' : country === 'US' ? 'USA' : country;
  const url = country === 'Others'
    ? `${API_BASE_URL}/universities`
    : `${API_BASE_URL}/universities/DetailsByCountryName?countryName=${encodeURIComponent(apiCountry)}`;

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) {
      res.status(response.status === 404 ? 404 : 502).json({ message: 'Unable to load universities.' });
      return;
    }

    const result: unknown = await response.json();
    const records: unknown = country === 'Others' && result && typeof result === 'object' && 'data' in result
      ? result.data
      : result;
    if (!Array.isArray(records)) {
      throw new Error('Invalid university API response');
    }
    const universities = records
      .filter((record): record is { Id: number; UniversityName?: string; InstituteName?: string } =>
        record !== null && typeof record === 'object' && typeof record.Id === 'number' &&
        typeof (country === 'Others' ? record.InstituteName : record.UniversityName) === 'string')
      .map(record => ({
        Id: record.Id,
        UniversityName: country === 'Others' ? record.InstituteName : record.UniversityName
      }));
    res.json(universities);
  } catch (error) {
    console.error('Unable to load universities:', error);
    res.status(502).json({ message: 'Unable to load universities.' });
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use('/**', (req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url)) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * The request handler used by the Angular CLI (dev-server and during build).
 */
export const reqHandler = createNodeRequestHandler(app);
