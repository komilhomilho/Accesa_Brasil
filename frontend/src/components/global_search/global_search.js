import storageService from '../../services/storage.service.js';

export function init() {
    const searchInput = document.getElementById('searchBarGlobal');
    const searchResultsContainer = document.getElementById('searchResults');

    const databaseItems = storageService.getLocalData();

    if (searchInput) {
        searchInput.focus();
    }

    function renderResults(itemsToRender) {
        if (!searchResultsContainer) return;

        searchResultsContainer.innerHTML = '';

        if (!itemsToRender || itemsToRender.length === 0) {
            searchResultsContainer.innerHTML = '<p class="text-muted p-2">Nenhum resultado encontrado.</p>';
            return;
        }

        const sortedItems = [...itemsToRender].sort((a, b) => {
            const titleA = a.titulo || a.title || a.nome || a.name || '';
            const titleB = b.titulo || b.title || b.nome || b.name || '';
            return titleA.localeCompare(titleB);
        });

        sortedItems.forEach(item => {
            const cardElement = document.createElement('div');
            cardElement.classList.add('custom-card', 'shadow-sm', 'p-3', 'mb-2', 'bg-body-tertiary', 'rounded');
            cardElement.style.cursor = 'pointer';

            const displayTitle = item.titulo || item.title || item.nome || item.name || 'Link sem título';
            const displayUrl = item.url || item.link || '#';

            cardElement.innerHTML = `
        <div style="display: flex; align-items: center; width: 100%;">
            <div style="flex: 1 1 0; min-width: 0; overflow: hidden;">
                <h5 class="mb-1 text-truncate">${displayTitle}</h5>
                <p class="mb-0 small text-primary text-truncate">${displayUrl}</p>
            </div>
        <button type="button" class="btn-like ms-2" aria-label="Favoritar link" data-fav-url="${displayUrl}" data-fav-title="${displayTitle}">
            <i class="bi ${storageService.isFavorite(displayUrl) ? 'bi-heart-fill' : 'bi-heart'}"></i>
        </button>
    </div>
`;

            // Like button handler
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
                if (displayUrl && displayUrl !== '#') {
                    storageService.storageClickLink(displayTitle, displayUrl);
                    sessionStorage.setItem('redirectTarget', displayUrl);
                    window.switchPage('redirect');
                }
            });

            searchResultsContainer.appendChild(cardElement);
        });
    }

    renderResults(databaseItems);

    if (searchInput) {
        searchInput.addEventListener('input', (event) => {
            const searchTerm = event.target.value.toLowerCase().trim();

            if (searchTerm === '') {
                renderResults(databaseItems);
                return;
            }

            const filteredResults = databaseItems.filter(item => {
                const title = (item.titulo || item.title || item.nome || item.name || '').toLowerCase();
                const url = (item.url || item.link || '').toLowerCase();

                let tagsText = '';
                if (Array.isArray(item.tags)) {
                    tagsText = item.tags.join(' ').toLowerCase();
                } else {
                    tagsText = (item.tag || item.tags || item.categoria || item.category || '').toLowerCase();
                }

                return title.includes(searchTerm) || url.includes(searchTerm) || tagsText.includes(searchTerm);
            });

            renderResults(filteredResults);
        });
    }
}
