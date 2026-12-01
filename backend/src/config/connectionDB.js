
import mongoose from 'mongoose';
import 'dotenv/config';

export default async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log('[Connected] MongoDB');

    } catch (err) {
        console.error('[MongoDB] Connection failed:', err.message);
        throw err;
    }
}
