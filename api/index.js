// Vercel serverless entry point. Every /api/* request is rewritten here.
import app from '../backend/app.js';
import { connectDB } from '../backend/config/db.js';

export default async function handler(req, res) {
  try {
    await connectDB();
  } catch (error) {
    console.error('Database connection failed:', error.message);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: 'The database is not reachable. Check MONGO_URI in the Vercel project settings.' }));
    return;
  }
  return app(req, res);
}
