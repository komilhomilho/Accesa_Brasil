
const KEYS = {
    DATA: '@accela:data',
    LAST_SYNC: '@accela:last_sync',
    HISTORY: 'linkHistory'
};

function getLastSync() {
    const data = localStorage.getItem(KEYS.LAST_SYNC);

    if (!data) return 0;

    const timestamp = Number(data);

    return Number.isSafeInteger(timestamp) && timestamp >= 0
        ? timestamp
        : 0;
}

function getLocalData() {
    const data = localStorage.getItem(KEYS.DATA);
    return data ? JSON.parse(data) : [];
}

function saveNewData(newData, lastSync) {
    console.log('[Storage] Trying to save...');

    if (!Array.isArray(newData) || newData.length === 0) {
        return;
    }

    const currentData = getLocalData();

    // Mantém os links antigos e atualiza os modificados
    const linksMap = new Map(
        currentData.map(item => [
            String(item._id ?? item.url),
            item
        ])
    );

    newData.forEach(item => {
        const key = String(item._id ?? item.url);
        linksMap.set(key, item);
    });

    const mergedData = Array.from(linksMap.values());

    // Primeiro persiste os dados
    localStorage.setItem(
        KEYS.DATA,
        JSON.stringify(mergedData)
    );

    // Depois atualiza o timestamp
    const timestamp = Number(lastSync);

    if (Number.isSafeInteger(timestamp) && timestamp >= 0) {
        localStorage.setItem(
            KEYS.LAST_SYNC,
            timestamp.toString()
        );
    }

    console.log('[Storage] Saved:', newData.length);
    console.log('[Storage] Total local links:', mergedData.length);
    console.log('[Storage] Last sync:', timestamp);
}

function storageClickLink(title, url) {
    const savedHistory = localStorage.getItem(KEYS.HISTORY);
    let historyArray = savedHistory ? JSON.parse(savedHistory) : [];

    const newRecord = {
        title,
        url,
        accessDate: new Date().toISOString()
    };

    historyArray.unshift(newRecord);

    if (historyArray.length > 50) {
        historyArray.pop();
    }

    localStorage.setItem(KEYS.HISTORY, JSON.stringify(historyArray));
}

function getHistory() {
    const savedHistory = localStorage.getItem(KEYS.HISTORY);
    return savedHistory ? JSON.parse(savedHistory) : [];
}

export default {
    getLastSync,
    getLocalData,
    saveNewData,
    storageClickLink,
    getHistory
};
