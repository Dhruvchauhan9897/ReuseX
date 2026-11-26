import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import path from 'path';
import crypto from 'crypto';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };

if (!getApps().length && firebaseConfig.projectId) {
  initializeApp({ projectId: firebaseConfig.projectId });
}
const adminAuth = getAuth();

interface AuthedRequest extends Request {
  user?: DecodedIdToken;
  rawBody?: Buffer;
}

const PROHIBITED_KEYWORDS = [
  'firearm', 'gun', 'ammunition', 'explosive', 'grenade',
  'stolen', 'counterfeit', 'replica', 'first copy', 'narcotic',
  'prescription drug', 'hazardous waste', 'radioactive', 'ivory', 'fake id'
];

const app = express();
app.set('trust proxy', 1);

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
  frameguard: false,
}));

const allowedOrigins = [
  process.env.APP_URL,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
].filter(Boolean) as string[];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.run.app')) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true,
}));

app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
}));

app.use(express.json({
  limit: '2mb',
  verify: (req: AuthedRequest, _res, buf) => {
    req.rawBody = buf;
  },
}));

async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const token = header.slice(7).trim();
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ReUseX Marketplace API' });
});

app.get('/api/payments/config', (_req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || '';
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET || '';
  res.json({
    razorpayConfigured: Boolean(keyId && keySecret),
    keyId: keyId ? keyId : null,
    cloudinaryConfigured: Boolean(cloudName && uploadPreset),
    cloudName: cloudName ? cloudName : null,
    uploadPreset: uploadPreset ? uploadPreset : null,
  });
});

app.post('/api/moderation/validate-listing', requireAuth, (req: AuthedRequest, res) => {
  const { title, description, sellingPrice, categoryId, condition } = req.body || {};
  if (typeof title !== 'string' || title.trim().length < 2) {
    return res.status(400).json({ allowed: false, reason: 'Product title must be at least 2 characters.' });
  }
  if (typeof description !== 'string' || description.trim().length < 5) {
    return res.status(400).json({ allowed: false, reason: 'Product description must be at least 5 characters.' });
  }
  if (typeof sellingPrice !== 'number' || Number.isNaN(sellingPrice) || sellingPrice < 0) {
    return res.status(400).json({ allowed: false, reason: 'Expected selling price must be a non-negative number.' });
  }
  const combined = `${title} ${description}`.toLowerCase();
  const matched = PROHIBITED_KEYWORDS.find((kw) => combined.includes(kw));
  if (matched) {
    return res.status(400).json({
      allowed: false,
      reason: `Listing blocked by marketplace safety policy (prohibited term detected: "${matched}").`,
    });
  }
  const safetyCriticalCategories = ['motorcycles_scooters', 'vehicle_spare_parts', 'industrial_machines', 'toys_baby'];
  const requiresSafetyNotice = safetyCriticalCategories.includes(String(categoryId || ''));
  return res.json({
    allowed: true,
    requiresSafetyNotice,
    sellerDisclosureNote: `Seller-reported condition (${condition || 'Used'}) — not independently verified until inspected.`,
  });
});

app.post('/api/payments/razorpay/create-order', requireAuth, async (req: AuthedRequest, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return res.status(503).json({
      code: 'RAZORPAY_NOT_CONFIGURED',
      error: 'Razorpay Test Mode keys (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured in server environment secrets.',
    });
  }

  const { amountInr, receipt, notes } = req.body || {};
  if (typeof amountInr !== 'number' || amountInr <= 0) {
    return res.status(400).json({ error: 'Valid positive amountInr is required.' });
  }

  try {
    const authString = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authString}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amountInr * 100),
        currency: 'INR',
        receipt: String(receipt || `rux_${Date.now()}`).slice(0, 40),
        notes: typeof notes === 'object' && notes ? notes : {},
      }),
    });

    const data = await rzpRes.json();
    if (!rzpRes.ok) {
      return res.status(502).json({ error: data?.error?.description || 'Failed to create Razorpay order.' });
    }
    return res.json({ order: data, keyId });
  } catch (err) {
    return res.status(502).json({ error: err instanceof Error ? err.message : 'Payment gateway error.' });
  }
});

app.post('/api/payments/razorpay/verify', requireAuth, (req: AuthedRequest, res) => {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return res.status(503).json({
      code: 'RAZORPAY_NOT_CONFIGURED',
      error: 'RAZORPAY_KEY_SECRET is not configured.',
    });
  }
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ verified: false, error: 'Missing Razorpay signature fields.' });
  }

  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const sigBuf = Buffer.from(String(razorpay_signature));
  const expBuf = Buffer.from(expected);
  const verified = sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

  if (!verified) {
    return res.status(400).json({ verified: false, error: 'Invalid Razorpay payment signature.' });
  }
  return res.json({ verified: true, razorpayOrderId: razorpay_order_id, razorpayPaymentId: razorpay_payment_id });
});

app.post('/api/payments/razorpay/webhook', (req: AuthedRequest, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return res.status(503).json({ error: 'Webhook secret not configured.' });
  }
  const signature = req.headers['x-razorpay-signature'];
  if (typeof signature !== 'string' || !req.rawBody) {
    return res.status(400).json({ error: 'Missing webhook signature.' });
  }
  const expected = crypto.createHmac('sha256', webhookSecret).update(req.rawBody).digest('hex');
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return res.status(401).json({ error: 'Invalid webhook signature.' });
  }
  return res.json({ received: true });
});

const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: true,
    credentials: true,
  },
});

io.use(async (socket, next) => {
  const token = socket.handshake.auth?.token;
  if (typeof token === 'string' && token.length > 0) {
    try {
      const decoded = await adminAuth.verifyIdToken(token);
      socket.data.uid = decoded.uid;
    } catch {
      socket.data.uid = null;
    }
  }
  next();
});

io.on('connection', (socket) => {
  if (socket.data.uid) {
    socket.join(`user:${socket.data.uid}`);
  }

  socket.on('join:conversation', (conversationId: string) => {
    if (typeof conversationId === 'string' && conversationId.length <= 64) {
      socket.join(`conv:${conversationId}`);
    }
  });

  socket.on('leave:conversation', (conversationId: string) => {
    if (typeof conversationId === 'string') {
      socket.leave(`conv:${conversationId}`);
    }
  });

  socket.on('message:send', (payload: {
    conversationId: string;
    messageId: string;
    senderUid: string;
    senderName: string;
    recipientUid?: string;
    text: string;
    createdAt: string;
  }) => {
    if (!socket.data.uid || socket.data.uid !== payload?.senderUid) return;
    if (!payload.conversationId || !payload.messageId || !payload.text) return;
    io.to(`conv:${payload.conversationId}`).emit('message:new', payload);
    if (payload.recipientUid) {
      io.to(`user:${payload.recipientUid}`).emit('notification:new', {
        type: 'message',
        title: `New message from ${payload.senderName}`,
        body: payload.text.slice(0, 120),
        link: '/messages',
      });
    }
  });

  socket.on('activity:notify', (payload: {
    targetUid: string;
    type: string;
    title: string;
    body: string;
    link?: string;
  }) => {
    if (!socket.data.uid || !payload?.targetUid) return;
    io.to(`user:${payload.targetUid}`).emit('notification:new', payload);
  });
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`ReUseX server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
