// import {loadConfig} from '../src/config/env.js';import {connectDB,disconnectDB} from '../src/config/db.js';import {ensureAdmin} from './admin.js';
// try{await connectDB(loadConfig().mongoUri);const u=await ensureAdmin();console.log('Admin available:',u.email);}catch(e){console.error(e.message);process.exitCode=1;}finally{await disconnectDB();}


import { loadConfig } from "../src/config/env.js";
import { connectDB, disconnectDB } from "../src/config/db.js";
import { ensureAdmin } from "./admin.js";
try {
  await connectDB(loadConfig().mongoUri);
  const u = await ensureAdmin();
  console.log("Admin available:", u.email);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await disconnectDB();
}
