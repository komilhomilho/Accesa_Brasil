export const welcomeHtml = `
<div class="redirect-box d-flex flex-column justify-content-center align-items-center text-center fg-white">

    <h1 class="fw-bold mb-3">Bem-vindo ao Accela!</h1>

    <p class="mb-4">
      Encontre, em um só lugar, links para serviços públicos
      que fazem parte do seu dia a dia.
    </p>

    <p class="mb-3">Aqui você pode acessar serviços como:</p>

    <ul class="text-start mb-4">
      <li>Transporte e atendimento Atende+</li>
      <li>Saúde e serviços do SUS</li>
      <li>Cadastro Único (CadÚnico)</li>
      <li>Benefícios sociais e documentos</li>
    </ul>

    <p class="mb-3">
      Escolha uma categoria no menu para encontrar o serviço
      que procura. Você também poderá salvar seus links favoritos.
    </p>

    <p class="redirect-warning small mb-0">
      O Accela reúne links para facilitar seu acesso.
      Ao selecionar um serviço, você será direcionado
      ao site responsável por ele.
    </p>
    <p></p>

    <button
    id="welcomeBtn"
    type="button"
    class="btn btn-custom"
    disabled
    onclick="localStorage.setItem('@accela:welcome_seen', 'true'); switchPage('home')"
>
    Aguarde...
</button>

</div>`;