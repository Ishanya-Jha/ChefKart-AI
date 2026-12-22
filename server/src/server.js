import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
const port = process.env.PORT || 5000;
try {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected');
  app.listen(port, () => console.log(`API running on ${port}`));
} catch (e) { console.error('Startup failed:', e.message); process.exit(1); }
