import { createClient } from "redis";

const redis = createClient({
    url: process.env.REDIS_URL,
    socket: {
        reconnectStrategy: (retries) =>
            Math.min(retries * 500, 5000)
    }
});

redis.on("error", (error) => {
    console.error("[Redis] Error:", error.message);
});

let connecting;

export async function ensureRedis() {
    try {
        if (redis.isReady) return true;

        if (!connecting) {
            connecting = redis.connect()
                .finally(() => {
                    connecting = null;
                });
        }

        await connecting;
        return redis.isReady;

    } catch (error) {
        console.error("[Redis] Unavailable:", error.message);
        return false;
    }
}

export default redis;