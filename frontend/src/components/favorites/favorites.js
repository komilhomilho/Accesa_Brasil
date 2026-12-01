import storageService from '../../services/storage.service.js';

function normalizeText(text = '') {
    return String(text)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

export function init() {
    const container = document.getElementById('favoritesContainer');
    const searchInput = document.getElementById('favoritesSearchBar');

    if (!container) return;

    function renderFavorites(searchTerm = '') {
        container.innerHTML = '';

        const favorites = storageService.getFavorites();

        let filtered = favorites;

        if (searchTerm) {
            const normalized = normalizeText(searchTerm);
            filtered = favorites.filter(fav => {
                const text = normalizeText(fav.title + ' ' + fav.url);
                return text.includes(normalized);
            });
        }

        if (filtered.length === 0) {
            container.innerHTML = `
                <div class="favorites-empty text-center mt-5">
                    <i class="bi bi-heart" style="font-size: 3rem; color: #72101D;"></i>
                    <p class="mt-3 text-muted">
                        ${searchTerm
                            ? 'Nenhum favorito encontrado para esta pesquisa.'
                            : 'Você ainda não tem favoritos. Toque no <i class="bi bi-heart"></i> ao lado de um link para salvá-lo aqui!'}
                    </p>
                </div>
            `;
            return;
        }

        const grid = document.createElement('div');
        grid.className = 'd-grid gap-2';

        filtered.forEach(fav => {
            const row = document.createElement('div');
            row.className = 'link-item-wrapper favorite-item';

            // Link button
            const linkBtn = document.createElement('button');
            linkBtn.type = 'button';
            linkBtn.className = 'btn btn-outline-danger text-start w-100 savedItem';
            linkBtn.style.paddingRight = '48px';
            linkBtn.textContent = fav.title;

            linkBtn.addEventListener('click', () => {
                storageService.storageClickLink(fav.title, fav.url);
                sessionStorage.setItem('redirectTarget', fav.url);
                window.switchPage('redirect');
            });

            // Remove / unlike button
            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.className = 'btn-like liked';
            removeBtn.setAttribute('aria-label', 'Remover dos favoritos');

            const heartIcon = document.createElement('i');
            heartIcon.className = 'bi bi-heart-fill';
            removeBtn.appendChild(heartIcon);

            removeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                storageService.removeFavorite(fav.url);
                renderFavorites(searchInput ? searchInput.value : '');
            });

            row.appendChild(linkBtn);
            row.appendChild(removeBtn);
            grid.appendChild(row);
        });

        container.appendChild(grid);
    }

    renderFavorites();

    if (searchInput) {
        searchInput.addEventListener('input', (event) => {
            renderFavorites(event.target.value);
        });
    }
}
