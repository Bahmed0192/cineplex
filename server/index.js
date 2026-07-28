import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import dns from 'dns';

// Force Node to prefer IPv4 lookups first.
// Prevents the 10+ seconds DNS timeout lag when calling external APIs like TMDB.
dns.setDefaultResultOrder('ipv4first');
try {
  dns.setServers(['1.1.1.1', '8.8.8.8']);
} catch (e) {
  console.warn('Failed to set public DNS servers:', e);
}

// Import middlewares
import { globalLimiter } from './middleware/rateLimiter.js';
import errorHandler from './middleware/errorHandler.js';

// Import routes
import authRoutes from './routes/authRoutes.js';
import tmdbRoutes from './routes/tmdbRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import watchlistRoutes from './routes/watchlistRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import discoverGalleryRoutes from './routes/discoverGalleryRoutes.js';

// Custom curation endpoints
import { getCurations, getCurationByType, updateCuration } from './controllers/contentController.js';
import { protect, adminOnly } from './middleware/auth.js';

// Models for seed checks
import Review from './models/Review.js';
import Blog from './models/Blog.js';
import Curation from './models/Curation.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ── SECURITY HEADERS & SANITIZATIONS ──
app.use(helmet({
  contentSecurityPolicy: false,
}));
app.use(mongoSanitize());
app.use(globalLimiter);

// CORS mapping supporting CLIENT_URL, FRONTEND_URL, and CORS_ORIGIN env vars
const rawOrigins = [
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
  process.env.CORS_ORIGIN,
];

const sanitizeUrl = (url) => (url ? url.trim().replace(/\/$/, '') : '');
const configuredOrigins = rawOrigins.map(sanitizeUrl).filter(Boolean);

const allowedOrigins = process.env.NODE_ENV === 'production'
  ? (configuredOrigins.length > 0 ? configuredOrigins : ['https://cineplex-rouge.vercel.app'])
  : [...configuredOrigins, 'http://localhost:5173', 'http://localhost:5174'];

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (Postman, curl, server-to-server)
    if (!origin) return callback(null, true);

    const cleanOrigin = origin.trim().replace(/\/$/, '');

    if (allowedOrigins.includes(cleanOrigin) || allowedOrigins.includes('*')) {
      return callback(null, true);
    }

    // In development mode, allow localhost origins
    if (process.env.NODE_ENV !== 'production' && (cleanOrigin.includes('localhost') || cleanOrigin.includes('127.0.0.1'))) {
      return callback(null, true);
    }

    return callback(new Error(`CORS policy blocked access for origin: ${origin}`));
  },
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

// ── CONNECT MONGO ATLAS ──
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB Connected successfully to Cluster');
    if (process.env.ENABLE_SEEDING === 'true' || process.env.NODE_ENV !== 'production') {
      seedDatabase();
    }
  })
  .catch(err => {
    console.error('MongoDB Atlas connection error:', err);
  });

// ── ROUTE MOUNTINGS ──
app.use('/api/auth', authRoutes);
app.use('/api/tmdb', tmdbRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/watchlist', watchlistRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/discover-galleries', discoverGalleryRoutes);

// Curations routes
app.get('/api/curation', getCurations);
app.get('/api/curation/:type', getCurationByType);
app.post('/api/curation', protect, adminOnly, updateCuration);

// Base ping endpoint for Render wake-ups
app.get('/ping', (req, res) => res.json({ status: 'active', timestamp: Date.now() }));

// Base root endpoint
app.get('/', (req, res) => {
  res.send('<h1>Cineplex API Server Active</h1><p>Navigate to the client dashboard at <a href="http://localhost:5174">http://localhost:5174</a> to explore movies.</p>');
});

// Global error boundary middleware
app.use(errorHandler);

// Listen
app.listen(PORT, () => {
  console.log(`Cineplex Express server running on port ${PORT}`);
});

// ── DATABASE SEEDING LOGIC ──
async function seedDatabase() {
  try {
    // Delete any old gstatic/aida placeholder seeds
    await Review.deleteMany({ avatarUrl: { $regex: 'gstatic|aida' } });
    await Blog.deleteMany({ imageUrl: { $regex: 'gstatic|aida' } });

    const reviewCount = await Review.countDocuments();
    if (reviewCount === 0) {
      await Review.create([
        {
          movieTitle: 'The Silent Orbit',
          movieId: '878',
          authorName: 'Arthur Pendelton',
          authorRole: 'Lead Critic, CineReview',
          avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
          rating: 9.5,
          date: 'Oct 14, 2024',
          content: 'An atmospheric masterpiece. Alistair Vance delivers his finest work, wrapping space silence in an emotionally resonant score.',
          title: 'A Masterclass in Silence'
        },
        {
          movieTitle: 'Cyberpunk Redux',
          movieId: '28',
          authorName: 'Marcus Kane',
          authorRole: 'Senior Writer, GridTech',
          avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80',
          rating: 8.8,
          date: 'Nov 2, 2024',
          content: 'Visual splendor meets razor-sharp commentary. The lighting design alone sets a benchmark for sci-fi noir.',
          title: 'Stunning Neon Visuals'
        }
      ]);
      console.log('CURATED REVIEWS SEEDED');
    }

    const blogCount = await Blog.countDocuments();
    if (blogCount === 0) {
      await Blog.create([
        {
          title: 'The Visual Grammar of Deep Space and Void',
          imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&h=450&q=80',
          date: 'Nov 12, 2024',
          author: {
            name: 'Sarah Jenkins',
            avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80'
          },
          content: 'Cinematographer Sarah Jenkins breaks down the composition choices of modern cosmic noir, exploring the relationship between pure black levels and claustrophobia.',
          category: 'CINEMATOGRAPHY',
          readTime: '6 min read'
        },
        {
          title: 'Virtual Production Bypasses Real Locations',
          imageUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=800&h=450&q=80',
          date: 'Dec 4, 2024',
          author: {
            name: 'Alistair Vance',
            avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80'
          },
          content: 'LED volumes and virtual environments are changing how directors structure blocking. Volumetric sets allow creators to focus entirely on visual depth, camera movement, and blocking.',
          category: 'PRODUCTION',
          readTime: '8 min read'
        }
      ]);
      console.log('CURATED BLOGS SEEDED');
    }

    const curationCount = await Curation.countDocuments();
    if (curationCount === 0) {
      await Curation.create([
        {
          type: 'hero',
          title: 'Interstellar',
          movieIds: ['157336'],
          metadata: new Map([['badge', 'FEATURED SELECTION']])
        },
        {
          type: 'collection_cyberpunk',
          title: 'Cyberpunk & Neon Aesthetics',
          movieIds: ['10376', '1103', '78'],
          metadata: new Map([
            ['description', 'High tech, low life, and neon rainy streets.'],
            ['badge', 'CYBERPUNK'],
            ['imageUrl', 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=800&h=450&q=80']
          ])
        },
        {
          type: 'collection_noir',
          title: 'Noir Legends & Detectives',
          movieIds: ['807', '1103'],
          metadata: new Map([
            ['description', 'Gritty investigations, dark alleys, and smoky shadows.'],
            ['badge', 'NOIR'],
            ['imageUrl', 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&h=450&q=80']
          ])
        }
      ]);
      console.log('CURATED COLLECTIONS SEEDED');
    }
  } catch (err) {
    console.error('Error seeding database:', err);
  }
}
