import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import authRoutes from './routes/authRoutes.js';
import issueRoutes from './routes/issueRoutes.js';
import { notFound, errorHandler } from './middleware/error.js';

const app = express();

app.use(helmet({
  contentSecurityPolicy: {
    // do not force https when running over plain http locally
    directives: { upgradeInsecureRequests: env.cookieSecure ? [] : null },
  },
}));
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api', notFound);

// In production, Express also serves the built React app
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
if (env.nodeEnv === 'production' && fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('/{*splat}', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use(notFound);
app.use(errorHandler);

export default app;
