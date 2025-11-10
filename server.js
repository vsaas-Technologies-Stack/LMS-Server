import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import connectDB from './configs/mongodb.js';
import connectCloudinary from './configs/cloudinary.js';

import cloudinaryTestRoute from './routes/test/cloudinaryTestRoute.js';

import { clerkWebhooks, stripeWebhooks } from './controllers/webhooks.js';
import educatorRouter from './routes/educatorRoutes.js';
import courseRouter from './routes/courseRoute.js';
import userRouter from './routes/userRoutes.js';
import { clerkMiddleware } from '@clerk/express';

const app = express();

await connectDB();
await connectCloudinary();

app.use(cors());

// 1) RAW body webhooks FIRST (no json parser, no auth)
// 1) raw for webhooks
app.post('/clerk',  express.raw({ type: 'application/json' }), clerkWebhooks);
app.post('/stripe', express.raw({ type: 'application/json' }), stripeWebhooks);

// 2) everything else AFTER
app.use(express.json());
app.use(clerkMiddleware());


app.use('/api/test/cloudinary', cloudinaryTestRoute);

// Routes
app.get('/', (req, res) => res.send("Vidhyapat API is working fine!"));
app.use('/api/educator', educatorRouter);
app.use('/api/course', courseRouter);
app.use('/api/user', userRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server is running on ${PORT}`));
