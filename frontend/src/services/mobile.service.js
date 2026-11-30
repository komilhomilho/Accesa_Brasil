
import api from './api.js';

async function checkUpdate(lastSyncDate) {
    try {
        const timestamp = Number(lastSyncDate);

        if (!Number.isSafeInteger(timestamp) || timestamp < 0) {
            throw new Error('Invalid last_sync timestamp.');
        }

        const { data } = await api.get('/mobile/check-update', {
            params: { last_sync: timestamp }
        });

        console.log('[Sync] Update check:', data);

        return data;

    } catch (error) {
        console.error('[Sync] Error checking updates:', error);
        throw error;
    }
}

async function syncData(lastSyncDate) {
    const timestamp = Number(lastSyncDate);

    const check = await checkUpdate(timestamp);

    if (!check.is_update) {
        console.log('[Sync] No updates available.');

        return {
            isUpdate: false,
            links: [],
            lastSync: timestamp
        };
    }

    try {
        const { data } = await api.get('/mobile/sync-service', {
            params: { last_sync: timestamp }
        });

        const links = data.links ?? [];

        const newLastSync = links.reduce((latest, item) => {
            const updatedAt = new Date(
                item.historicoAtualizacoes
            ).getTime();

            return Number.isFinite(updatedAt)
                ? Math.max(latest, updatedAt)
                : latest;

        }, timestamp);

        console.log('[Sync] Links received:', links.length);
        console.log('[Sync] New last_sync:', newLastSync);

        return {
            isUpdate: links.length > 0,
            links,
            lastSync: newLastSync
        };

    } catch (error) {
        console.error('[Sync] Synchronization error:', error);
        throw error;
    }
}

export default { checkUpdate, syncData };
