
import storageService from '../services/storage.service.js';

function escapeHTML(value = '') {
    return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

export default function subCategory(
    textPrincipal,
    bg = "#72101D",
    idSearch = "#"
) {
    // Recupera os links armazenados localmente
    const allLinks = storageService.getLocalData();

    // Filtra os links pela tag da categoria
    const filteredLinks = allLinks.filter(link =>
        Array.isArray(link.tags) &&
        link.tags.some(tag =>
            tag.toLowerCase() === textPrincipal.toLowerCase()
        )
    );

    // Define o ID do dropdown
    const id = String(idSearch || textPrincipal)
        .replace(/^#/, '')
        .replace(/[^a-zA-Z0-9_-]/g, '-');

    // Gera os botões
    const buttons = filteredLinks.length
        ? filteredLinks.map(link => {
            let url;

            try {
                const parsed = new URL(link.url);

                if (!['http:', 'https:'].includes(parsed.protocol)) {
                    return '';
                }

                url = escapeHTML(parsed.href);
            } catch {
                return '';
            }

            return `
                <a
                    href="${url}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn-outline-danger text-start"
                >
                    ${escapeHTML(link.name)}
                    <i class="bi bi-box-arrow-up-right ms-2"></i>
                </a>
            `;
        }).join('')
        : `
            <p class="text-muted mb-0">
                Nenhum serviço disponível nesta categoria.
            </p>
        `;

    return `
        <details
            class="accordion-item"
            name="subCategoryAccordion"
            id="${escapeHTML(id)}"
        >
            <summary
                class="accordion-header accordion-button cor_vermelha"
                style="background-color: ${bg};"
            >
                ${escapeHTML(textPrincipal)}
            </summary>

            <div class="accordion-body">
                <div class="d-flex flex-wrap gap-2">
                    ${buttons}
                </div>
            </div>
        </details>
    `;
}
