import model from '../../shared/models/link.model.js';

function parseDate(value) {
    if (!value) return new Date(0);
    const asNumber = Number(value);
    if (Number.isFinite(asNumber)) return new Date(asNumber);
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? new Date(0) : parsed;
}

export default async function syncService(previousUpdateDate) {
    const date = parseDate(previousUpdateDate);
    console.log(date)
    const response = await model.find()
        .where('historicoAtualizacoes')
        .gt(date)
        .lean()
        .exec();

    console.log(response)

    console.log(response)
    console.log('date:', date.toISOString(), 'count:', response.length);
    return response;
}