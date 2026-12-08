import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';

try {
  await connectDB(env.mongoUri);
  app.listen(env.port, (err) => {
    if (err) throw err;
    console.log(`API running on http://localhost:${env.port}`);
  });
} catch (err) {
  console.error('Failed to start server:', err.message);
  process.exit(1);
}
