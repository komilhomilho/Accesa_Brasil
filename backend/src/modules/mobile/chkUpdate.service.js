
import model from '../../shared/models/link.model.js';
import redis, { ensureRedis } from '../../config/redis.js';

const VERSION_KEY = "mobile:check-update:version";
const LAST_SYNC_KEY = "mobile:check-update:last-sync";
const CACHE_TTL = 60 * 60 * 24;

// Obtém a última atualização do MongoDB
async function getDatabaseLastSync() {
    const latest = await model.findOne({
        historicoAtualizacoes: { $type: "date" }
    })
        .sort({ historicoAtualizacoes: -1 })
        .select({ historicoAtualizacoes: 1 })
        .lean()
        .exec();

    return latest?.historicoAtualizacoes
        ? new Date(latest.historicoAtualizacoes).getTime()
        : 0;
}

// Invalida a versão do cache
export async function invalidateChkUpdateCache() {
    try {
        if (await ensureRedis()) {
            await redis.incr(VERSION_KEY);
            console.log("[Cache] Version incremented.");
        }
    } catch (error) {
        console.error("[Cache] Invalidation error:", error.message);
    }
}

export default async function chkUpdate(last_sync) {
    const clientLastSync = Number(last_sync);

    if (
        last_sync === null ||
        last_sync === undefined ||
        String(last_sync).trim() === "" ||
        !Number.isSafeInteger(clientLastSync) ||
        clientLastSync < 0
    ) {
        throw new Error("Invalid last_sync parameter.");
    }

    let databaseLastSync;

    if (await ensureRedis()) {
        try {
            const version = await redis.get(VERSION_KEY) ?? "0";
            const cacheKey = `${LAST_SYNC_KEY}:${version}`;

            const cached = await redis.get(cacheKey);

            if (cached !== null) {
                console.log("[Cache] HIT");
                databaseLastSync = Number(cached);
            } else {
                console.log("[Cache] MISS");

                databaseLastSync = await getDatabaseLastSync();

                await redis.set(
                    cacheKey,
                    String(databaseLastSync),
                    { EX: CACHE_TTL }
                );

                console.log("[Cache] Saved:", databaseLastSync);
            }

        } catch (error) {
            console.error("[Cache] Error:", error.message);
            databaseLastSync = await getDatabaseLastSync();
        }
    } else {
        databaseLastSync = await getDatabaseLastSync();
    }

    const isUpdate = clientLastSync < databaseLastSync;

    console.log("[Sync] Client last_sync:", clientLastSync);
    console.log("[Sync] Database last_sync:", databaseLastSync);
    console.log("[Sync] Is update:", isUpdate);

    return isUpdate;
}
