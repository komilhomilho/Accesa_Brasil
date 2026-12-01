import storageService from '../../../services/storage.service.js';

function normalizeText(text = '') {
    return String(text)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

const MAIN_TAGS = ['transporte', 'transito', 'acessibilidade', 'isencoes'];

const SUBCATEGORIES = [
    { 
        name: 'Transporte Público e Especial', 
        tags: ['bilhete-unico', 'atende-mais', 'passe-livre', 'sptrans'] 
    },
    { 
        name: 'Veículos, Vagas e Rodízio', 
        tags: ['rodizio', 'detran', 'credencial', 'estacionamento', 'isencoes', 'ipi', 'iof'] 
    }
];

function getTags(item) {
    if (Array.isArray(item.tags)) {
        return item.tags.map(normalizeText);
    }
    return [];
}

function getTitle(item) {
    return item.name || item.nome || item.title || item.titulo || 'Serviço sem título';
}

function getDescription(item) {
    return item.description || item.desc || '';
}

function getUrl(item) {
    return item.url || '';
}

export function init() {
    // Tenta localizar o container imediatamente ou aguarda um breve ciclo do DOM
    const runInit = () => {
        const container = document.querySelector('.specify-container');
        const searchInput = document.querySelector('.specify-search input');

        if (!container) return;

        const allData = storageService.getLocalData() || [];

        const transportData = allData.filter(item => {
            const tags = getTags(item);
            return MAIN_TAGS.some(tag => tags.includes(tag));
        });

        function createLinkButton(item) {
            const wrapper = document.createElement('div');
            wrapper.className = 'link-item-wrapper';

            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'btn btn-outline-danger text-start w-100';

            const title = getTitle(item);
            const description = getDescription(item);
            const url = getUrl(item);

            button.textContent = title;

            if (description) {
                button.title = description;
            }

            let validUrl = false;
            try {
                const parsedUrl = new URL(url);
                validUrl = ['http:', 'https:'].includes(parsedUrl.protocol);
            } catch {
                validUrl = false;
            }

            if (!validUrl) {
                button.disabled = true;
                wrapper.appendChild(button);
                return wrapper;
            }

            button.addEventListener('click', () => {
                storageService.storageClickLink(title, url);
                sessionStorage.setItem('redirectTarget', url);
                window.switchPage('redirect');
            });

            // Like / favorite button
            const likeBtn = document.createElement('button');
            likeBtn.type = 'button';
            likeBtn.className = 'btn-like';
            likeBtn.setAttribute('aria-label', 'Favoritar link');

            const heartIcon = document.createElement('i');
            const isFav = storageService.isFavorite(url);
            heartIcon.className = isFav ? 'bi bi-heart-fill' : 'bi bi-heart';
            likeBtn.appendChild(heartIcon);

            if (isFav) likeBtn.classList.add('liked');

            likeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const nowFav = storageService.toggleFavorite(title, url);
                heartIcon.className = nowFav ? 'bi bi-heart-fill' : 'bi bi-heart';
                likeBtn.classList.toggle('liked', nowFav);
            });

            wrapper.appendChild(button);
            wrapper.appendChild(likeBtn);
            return wrapper;
        }

        function renderCategoryResults(searchTerm = '') {
            container.innerHTML = '';
            container.classList.add('accordion');

            const normalizedSearch = normalizeText(searchTerm);
            let totalServices = 0;

            SUBCATEGORIES.forEach(subcategory => {
                const subcategoryTags = subcategory.tags.map(normalizeText);

                const matchingLinks = transportData.filter(item => {
                    const tags = getTags(item);
                    const belongsToSubcategory = subcategoryTags.some(tag => tags.includes(tag));

                    if (!belongsToSubcategory) return false;
                    if (!normalizedSearch) return true;

                    const searchableText = normalizeText([
                        getTitle(item),
                        getDescription(item),
                        ...tags
                    ].join(' '));

                    return searchableText.includes(normalizedSearch);
                });

                if (matchingLinks.length === 0) return;

                totalServices += matchingLinks.length;

                const details = document.createElement('details');
                details.className = 'accordion-item';
                details.setAttribute('name', 'transportAccordion');

                const summary = document.createElement('summary');
                summary.className = 'accordion-header accordion-button cor_vermelha';
                summary.textContent = `${subcategory.name} (${matchingLinks.length})`;

                const body = document.createElement('div');
                body.className = 'accordion-body';

                const linksContainer = document.createElement('div');
                linksContainer.className = 'd-grid gap-2';

                matchingLinks.sort((a, b) => getTitle(a).localeCompare(getTitle(b), 'pt-BR'));

                matchingLinks.forEach(item => {
                    linksContainer.appendChild(createLinkButton(item));
                });

                body.appendChild(linksContainer);
                details.appendChild(summary);
                details.appendChild(body);
                container.appendChild(details);
            });

            if (totalServices === 0) {
                container.innerHTML = `
                    <p class="text-muted text-center mt-4" role="status">
                        Nenhum serviço encontrado nesta categoria.
                    </p>
                `;
            }
        }

        renderCategoryResults();

        if (searchInput) {
            searchInput.oninput = event => {
                renderCategoryResults(event.target.value);
            };
        }
    };

    if (document.querySelector('.specify-container')) {
        runInit();
    } else {
        setTimeout(runInit, 50);
    }
}