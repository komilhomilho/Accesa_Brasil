import subCategory from './subCategory.js';

const html = `
    <div class="accordion">
        ${subCategory('Transporte', '#72101D', '#transporte')}
        ${subCategory('Saúde', '#72101D', '#saude')}
        ${subCategory('Benefícios', '#72101D', '#beneficios')}
        ${subCategory('Documentos', '#72101D', '#documentos')}
    </div>
`;

document.querySelector('#categorias').innerHTML = html;