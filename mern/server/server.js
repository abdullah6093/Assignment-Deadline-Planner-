import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import { seedDatabase } from './utils/seedData.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  if (!process.env.JWT_SECRET) {
    console.error('[FATAL] JWT_SECRET is missing. Copy .env.example to .env and set JWT_SECRET.');
    process.exit(1);
  }

  await connectDB();

  // Ensure demo users and 8 core records exist on first boot
  const seedResult = await seedDatabase({ force: false });
  if (!seedResult.skipped) {
    console.log('[SEED] Auto-seeded initial demo users and 8 core tasks.');
  }

  app.listen(PORT, () => {
    console.log(`[SERVER] DeadlineIQ Express API running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[FATAL] Could not start server:', err);
  process.exit(1);
});
