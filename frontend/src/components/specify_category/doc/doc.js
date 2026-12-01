import storageService from '../../../services/storage.service.js';

function normalizeText(text = '') {
    return String(text)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

// 1. Tags principais para filtrar a categoria geral
const MAIN_TAGS = ['cadastro', 'documento'];

// 2. Subcategorias com suas respectivas tags para separar em acordeões
const SUBCATEGORIES = [
    { 
        name: 'Identidade e Cadastros Pessoais', 
        tags: ['cpf', 'identidade', 'cin', 'poupatempo', 'certidao'] 
    },
    { 
        name: 'Órgãos e Programas Sociais', 
        tags: ['gov-br', 'cras', 'acolhimento', 'assistencia-social'] 
    }
];

function getTags(item) {
    if (Array.isArray(item.tags)) {
        return item.tags.map(normalizeText);
    }
    return [];
}

function getTitle(item) {
    return item.titulo || item.title || item.nome || item.name || 'Serviço sem título';
}

function getDescription(item) {
    return item.description || item.desc || '';
}

function getUrl(item) {
    return item.url || item.link || '#';
}

export function init() {
    const container = document.querySelector('.specify-container');
    const searchInput = document.querySelector('.specify-search input');

    if (!container) return;

    const allData = storageService.getLocalData() || [];

    // Filtra apenas os itens da categoria principal
    const documentsData = allData.filter(item => {
        let tagsText = '';
        if (Array.isArray(item.tags)) {
            tagsText = item.tags.join(' ').toLowerCase();
        } else {
            tagsText = (item.tag || item.categoria || item.category || '').toLowerCase();
        }

        return MAIN_TAGS.some(tag => tagsText.includes(tag));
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

            // Filtra os itens que pertencem a esta subcategoria e atendem à pesquisa
            const matchingLinks = documentsData.filter(item => {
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

            // Se não houver itens nesta subcategoria, não exibe o acordeão
            if (matchingLinks.length === 0) return;

            totalServices += matchingLinks.length;

            // Cria o elemento de acordeão (<details>)
            const details = document.createElement('details');
            details.className = 'accordion-item';
            details.setAttribute('name', 'documentsAccordion');

            const summary = document.createElement('summary');
            summary.className = 'accordion-header accordion-button cor_vermelha';
            summary.textContent = `${subcategory.name} (${matchingLinks.length})`;

            const body = document.createElement('div');
            body.className = 'accordion-body';

            const linksContainer = document.createElement('div');
            linksContainer.className = 'd-grid gap-2';

            // Ordena alfabeticamente
            matchingLinks.sort((a, b) => getTitle(a).localeCompare(getTitle(b), 'pt-BR'));

            matchingLinks.forEach(item => {
                linksContainer.appendChild(createLinkButton(item));
            });

            body.appendChild(linksContainer);
            details.appendChild(summary);
            details.appendChild(body);

            container.appendChild(details);
        });

        // Caso nenhum item corresponda à busca geral ou às subcategorias
        if (totalServices === 0) {
            container.innerHTML = `
                <p class="text-muted text-center mt-4" role="status">
                    Nenhum serviço encontrado nesta categoria.
                </p>
            `;
        }
    }

    // Renderização inicial
    renderCategoryResults();

    // Pesquisa em tempo real
    if (searchInput) {
        searchInput.oninput = event => {
            renderCategoryResults(event.target.value);
        };
    }
}