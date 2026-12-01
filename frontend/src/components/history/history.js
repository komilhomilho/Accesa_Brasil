import storageService from '../../services/storage.service.js';

export function init() {
    const container = document.getElementById('historyResults');
    if (!container) return;

    const historyArray = storageService.getHistory();

    container.innerHTML = '';

    if (historyArray.length === 0) {
        container.innerHTML = '<p class="text-center text-muted mt-5">Você ainda não acessou nenhum link.</p>';
        return;
    }

    historyArray.forEach(item => {
        const cardElement = document.createElement('div');
        cardElement.classList.add('custom-card', 'shadow-sm', 'p-3', 'mb-3', 'bg-body-tertiary', 'rounded');
        cardElement.style.cursor = 'pointer';

        const dateObj = new Date(item.accessDate || item.dataAcesso);
        const formattedDate = dateObj.toLocaleDateString('pt-BR') + ' às ' + dateObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

        const displayTitle = item.title || item.titulo || 'Sem título';
        const displayUrl = item.url || '#';

        cardElement.innerHTML = `
            <div style="display: flex; align-items: center; width: 100%;">
                <div style="flex: 1 1 0; min-width: 0; overflow: hidden;">
                    <h5 class="mb-1 text-truncate">${displayTitle}</h5>
                    <p class="mb-0 small text-primary text-truncate">${displayUrl}</p>
                    <small style="color: rgba(255, 255, 255, 0.75);"><i class="bi bi-clock"></i> Acessado em: ${formattedDate}</small>
                </div>
                <button type="button" class="btn-like ms-2" aria-label="Favoritar link">
                    <i class="bi ${storageService.isFavorite(displayUrl) ? 'bi-heart-fill' : 'bi-heart'}"></i>
                </button>
            </div>
        `;

        const likeBtn = cardElement.querySelector('.btn-like');
        if (likeBtn) {
            if (storageService.isFavorite(displayUrl)) likeBtn.classList.add('liked');

            likeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const nowFav = storageService.toggleFavorite(displayTitle, displayUrl);
                const icon = likeBtn.querySelector('i');
                icon.className = nowFav ? 'bi bi-heart-fill' : 'bi bi-heart';
                likeBtn.classList.toggle('liked', nowFav);
            });
        }

        cardElement.addEventListener('click', () => {
            sessionStorage.setItem('redirectTarget', displayUrl);
            window.switchPage('redirect');
        });

        container.appendChild(cardElement);
    });
}
