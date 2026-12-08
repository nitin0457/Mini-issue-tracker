import 'dotenv/config';

const { NODE_ENV = 'development', PORT = '5000', MONGO_URI, JWT_SECRET, JWT_EXPIRES_IN = '1d', COOKIE_SECURE } = process.env;

if (!MONGO_URI) throw new Error('MONGO_URI is not set. Copy server/.env.example to server/.env');
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set and at least 32 characters long (see server/.env.example)');
}

export const env = {
  nodeEnv: NODE_ENV,
  port: Number(PORT),
  mongoUri: MONGO_URI,
  jwtSecret: JWT_SECRET,
  jwtExpiresIn: JWT_EXPIRES_IN,
  cookieSecure: COOKIE_SECURE ? COOKIE_SECURE === 'true' : NODE_ENV === 'production',
};
