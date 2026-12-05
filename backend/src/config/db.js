import dns from 'node:dns';
import mongoose from 'mongoose';

export async function connectDB(uri) {
  const mongoUri = uri || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/solar_scheme_db';
  mongoose.set('strictQuery', true);
  try {
    await mongoose.connect(mongoUri);
  } catch (err) {
    // Node.js c-ares SRV lookups can fail on some Windows/ISP DNS setups; retry via public DNS.
    if (mongoUri.startsWith('mongodb+srv://') && /querySrv|ECONNREFUSED|ETIMEOUT/i.test(err?.message || '')) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      await mongoose.connect(mongoUri);
    } else {
      throw err;
    }
  }
  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
}
