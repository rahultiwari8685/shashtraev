// import mongoose from 'mongoose';
// import { models } from '../models/index.js';
// export async function connectDB(uri) { await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000, autoIndex: false }); await Promise.all(models.map(m => m.createIndexes())); }
// export const disconnectDB = () => mongoose.disconnect();


import mongoose from "mongoose";
import { models } from "../models/index.js";
export async function connectDB(uri) {
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
    autoIndex: false,
  });
  await Promise.all(models.map((m) => m.createIndexes()));
}
export const disconnectDB = () => mongoose.disconnect();
