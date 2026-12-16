import mongoose from 'mongoose';

let bucket;

export async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI);
  bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'covers' });
  console.log('MongoDB connected');
}

export function getBucket() {
  if (!bucket) throw new Error('GridFS bucket not initialised');
  return bucket;
}
