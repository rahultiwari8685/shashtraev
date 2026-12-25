// import 'dotenv/config';
// export function loadConfig(env = process.env) {
//   const { MONGODB_URI: mongoUri, JWT_SECRET: jwtSecret } = env;
//   if (!mongoUri || !/^mongodb(\+srv)?:\/\//.test(mongoUri)) throw new Error('Set MONGODB_URI in .env');
//   if (!jwtSecret || jwtSecret.length < 32 || jwtSecret.startsWith('replace_with')) throw new Error('Set a random JWT_SECRET of at least 32 characters');
//   const port = Number(env.PORT || 5000);
//   if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
//   const origins = (env.FRONTEND_ORIGINS || 'http://localhost:3000').split(',').map(s => s.trim()).filter(Boolean);
//   if (origins.some(o => { try { const u = new URL(o); return !['http:', 'https:'].includes(u.protocol) || u.origin !== o; } catch { return true; } })) throw new Error('FRONTEND_ORIGINS must contain exact HTTP(S) origins');
//   return { mongoUri, jwtSecret, port, origins, production: env.NODE_ENV === 'production', trustProxy: env.TRUST_PROXY === '1' ? 1 : false };
// }


import "dotenv/config";
export function loadConfig(env = process.env) {
  const { MONGODB_URI: mongoUri, JWT_SECRET: jwtSecret } = env;
  if (!mongoUri || !/^mongodb(\+srv)?:\/\//.test(mongoUri))
    throw new Error("Set MONGODB_URI in .env");
  if (
    !jwtSecret ||
    jwtSecret.length < 32 ||
    jwtSecret.startsWith("replace_with")
  )
    throw new Error("Set a random JWT_SECRET of at least 32 characters");
  const port = Number(env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error("Invalid PORT");
  const origins = (env.FRONTEND_ORIGINS || "http://localhost:3000")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (
    origins.some((o) => {
      try {
        const u = new URL(o);
        return !["http:", "https:"].includes(u.protocol) || u.origin !== o;
      } catch {
        return true;
      }
    })
  )
    throw new Error("FRONTEND_ORIGINS must contain exact HTTP(S) origins");
  return {
    mongoUri,
    jwtSecret,
    port,
    origins,
    production: env.NODE_ENV === "production",
    trustProxy: env.TRUST_PROXY === "1" ? 1 : false,
  };
}

