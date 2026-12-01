
import 'dotenv/config';
import app from './app.js';
import connectDB from './config/connectionDB.js';

const webPort = Number(process.env.PORT_WEB || 3000);

async function startServer() {
    await connectDB();

    const server = app.listen(webPort, '127.0.0.1', () => {
        console.log(`[WEB] Server running at http://127.0.0.1:${webPort}`);
    });

    server.on('error', (err) => {
        console.error('[WEB] Server error:', err);
        process.exit(1);
    });
}

startServer().catch((err) => {
    console.error('[WEB] Failed to start:', err.message);
    process.exit(1);
});
