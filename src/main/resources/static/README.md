# Cadastro Empresarial · Grupo Contabilizaí

Painel em HTML, CSS e JavaScript que usa as rotas da API Spring Boot. A listagem permite buscar por razão social, CNPJ ou e-mail e filtrar por regime tributário. Abra **Ver detalhes** para consultar, editar ou excluir uma empresa. Use **Nova empresa** para cadastrar.

## Testar no computador

1. Copie `index.html`, `styles.css`, `config.js`, `app.js` e a pasta `assets/` para `src/main/resources/static/` do seu projeto `cadastro-api`.
2. Deixe `apiOrigin` vazio no arquivo de configuração.
3. No PowerShell que tem as variáveis de conexão ao Supabase, abra a pasta do `pom.xml` e execute `.\mvnw.cmd spring-boot:run`.
4. Abra [http://localhost:8080/](http://localhost:8080/) e confira se aparece **API conectada**. O Spring serve a página e a API na mesma origem nesse modo.

O navegador envia somente os campos do cadastro. A senha do Supabase continua no ambiente do backend.

## Publicar no GitHub Pages

1. Hospede o Spring Boot em um serviço que ofereça um endereço público HTTPS. Configure nesse serviço as variáveis de ambiente de conexão ao Supabase e teste primeiro o `GET /api/empresas` no endereço publicado.
2. No projeto Java, autorize a origem do seu site no `EmpresaController`. Exemplo para um site de projeto do GitHub Pages.

   ```java
   import org.springframework.web.bind.annotation.CrossOrigin;
   ```

   Coloque a anotação acima da classe, junto a `@RestController`.

   ```java
   @CrossOrigin(origins = "https://SEU_USUARIO.github.io")
   ```

   Use o domínio real do Pages, sem o caminho do repositório. Publique novamente o backend depois desse ajuste. CORS permite as chamadas do navegador dessa origem. Para uma demonstração pública sem autenticação, use um banco de demonstração com dados fictícios, pois uma API pública sem autenticação deixa as operações acessíveis a quem chamar suas rotas.

3. No front, edite `config.js` e informe a origem pública da API. Exemplo.

   ```javascript
   window.CADASTRO_CONFIG = {
       apiOrigin: "https://sua-api.exemplo.com",
   };
   ```

4. Copie os quatro arquivos do front e a pasta `assets/` para a pasta `docs/` na raiz do repositório. Envie para o GitHub. Em **Settings → Pages**, selecione **Deploy from a branch**, escolha a branch em que você enviou os arquivos e a pasta **/docs**. Salve e abra o endereço indicado pelo GitHub.

Referências de configuração [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) e [CORS no Spring MVC](https://docs.spring.io/spring-framework/reference/web/webmvc-cors.html).

## Rotas usadas

| Operação | Requisição | Sucesso esperado |
|---|---|---|
| Listar | `GET /api/empresas` | `200` e uma lista |
| Consultar | `GET /api/empresas/{id}` | `200` e a empresa |
| Cadastrar | `POST /api/empresas` | `201` e a nova empresa |
| Editar | `PUT /api/empresas/{id}` | `200` e a empresa atualizada |
| Excluir | `DELETE /api/empresas/{id}` | `204` sem corpo |

A criação e a edição enviam `razaoSocial`, `cnpj`, `email` e `regimeTributario`. A tela mostra mensagens de erro retornadas pela API em texto ou no campo `message` ou `detail` de um JSON. O CNPJ é exibido com máscara e enviado com letras maiúsculas e sem pontuação.

## Identidade visual

Versão demonstrativa do desafio técnico. O logotipo e o ícone da aba vêm do [site institucional do Grupo Contabilizaí](https://grupocontabilizai.com/). A interface usa Poppins, distribuída com a licença em `assets/poppins-OFL.txt`.
