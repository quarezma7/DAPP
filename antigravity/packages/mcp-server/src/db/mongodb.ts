import mongoose from 'mongoose';

let isConnected = false;

export async function connectMongo(): Promise<void> {
  if (isConnected) return;

  const uri = process.env['MONGODB_URI'];
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not set');
  }

  await mongoose.connect(uri, {
    // Read-only: no writes ever happen from MCP server
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 10000,
  });

  isConnected = true;
  console.error('[MCP] MongoDB connected (read-only)');

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    console.error('[MCP] MongoDB disconnected');
  });
}
