---

### 2. Arquivo `PROMPTS.md` (Raiz do projeto, ao lado do `README.md`)

```markdown
# Histórico de Prompts e Iterações com IA

Este documento registra a sequência cronológica dos prompts utilizados com agentes de IA (ChatGPT e Gemini) durante o desenvolvimento do projeto, incluindo os problemas encontrados e os ajustes realizados.

---

## Etapa 1 — Configuração de Infraestrutura e Conexão com PostgreSQL (Supabase)

### Prompt 1
> "Preciso desenvolver uma API REST em Java com Spring Boot para cadastro de empresas (razão social, CNPJ, e-mail e regime tributário). Quero conectar o Spring Boot local a um banco PostgreSQL hospedado no Supabase usando variáveis de ambiente no Windows PowerShell e validar a estrutura da tabela com Hibernate."

- **Resultado:** Funcionou. A aplicação conectou via Session Pooler do Supabase e validou a tabela `empresa` com `spring.jpa.hibernate.ddl-auto=validate`.
- **Problema encontrado depois:** Ao reiniciar o terminal ou abrir uma nova aba no VS Code, as variáveis de ambiente definidas via `$env:` no PowerShell eram perdidas, causando erro `Unable to determine Dialect without JDBC metadata` na inicialização.
- **O que fiz depois:** Pedi orientação para tornar a configuração persistente sem expor senhas no Git. Criei um arquivo `.env` na raiz do projeto, adicionei `.env` ao `.gitignore` e configurei `spring.config.import=optional:file:.env[.properties]` no `application.properties`.

---

## Etapa 2 — Criação do Endpoint de Cadastro (`POST`) e Tratamento de Erros HTTP

### Prompt 2
> "Como criar o `EmpresaController.java` com `@RestController` e `@RequestMapping('/api/empresas')` para receber um JSON no `@PostMapping`, chamar o método `cadastrar()` do `EmpresaService` e retornar `201 Created`?"

- **Resultado:** O endpoint foi criado e gravou o primeiro registro no Supabase.
- **Problema encontrado depois:** Ao testar o cadastro duplicado no Insomnia, o `Service` lançava `IllegalArgumentException`, mas como o `Controller` não capturava a exceção, a API devolvia `500 Internal Server Error`. Além disso, CNPJ inválido e CNPJ duplicado caíam na mesma exceção, impedindo diferenciar `400 Bad Request` de `409 Conflict`.

### Prompt 3
> "Preciso criar uma exceção personalizada `CnpjDuplicadoException` que estenda `RuntimeException`, lançá-la apenas na verificação de CNPJ duplicado no `EmpresaService` e capturar no `EmpresaController` para retornar `409 Conflict` na duplicidade e `400 Bad Request` quando o CNPJ estiver vazio ou malformado."

- **Resultado:** Funcionou. A API passou a responder `201 Created` para novos cadastros, `400 Bad Request` para dados inválidos e `409 Conflict` para CNPJs já cadastrados.

---

## Etapa 3 — Listagem Geral e Consulta por ID (`GET`)

### Prompt 4
> "Implementei `listarEmpresas()` usando `findAll()` e `buscarPorEmpresa(Long id)` usando `findById(id)`. Como retornar `404 Not Found` quando o ID não existir no banco e por que `findById` deu erro de compilação com `Long`?"

- **Problema encontrado:** O tipo da chave primária definido na interface `EmpresaRepository extends JpaRepository<Empresa, Integer>` era `Integer` (compatível com `SERIAL`/`int4` no PostgreSQL), causando incompatibilidade de tipos com `Long`. Além disso, `RuntimeException` genérica retornava erro `500` para IDs inexistentes.
- **O que fiz depois:** Ajustei o tipo do parâmetro `id` para `Integer` no `Service` e no `Controller`, criei a exceção `EmpresaNaoEncontradaException` e tratei no `Controller` para retornar `404 Not Found`.

---

## Etapa 4 — Atualização (`PUT`) e Remoção (`DELETE`)

### Prompt 5
> "Como implementar a atualização (`PUT /api/empresas/{id}`) garantindo que a empresa possa manter seu próprio CNPJ sem disparar erro de duplicidade, mas bloqueando se tentar usar o CNPJ de outra empresa já cadastrada?"

- **Problema encontrado durante a implementação:** Ao copiar a estrutura do método de criação para o método `atualizarEmpresa`, a anotação `@PostMapping` foi mantida por engano, gerando erro de inicialização (`Ambiguous mapping` no Spring Boot) e posteriormente `405 Method Not Allowed`.
- **O que fiz depois:** Corrigi a anotação para `@PutMapping("/{id}")`, validei a comparação `!empresaExistente.getCnpj().equals(cnpjPadronizado)` antes de checar duplicidade no banco e testei todos os fluxos (`200`, `400`, `404`, `409`) no Insomnia.

### Prompt 6
> "Implementei `deletarPorId` no `Service` e `@DeleteMapping('/{id}')` no `Controller` retornando `ResponseEntity.noContent().build()`, mas ocorreu erro de compilação ao tentar retornar `.body(e.getMessage())` no `catch` de `EmpresaNaoEncontradaException`."

- **O que fiz depois:** Alterei o retorno do método no `Controller` de `ResponseEntity<Void>` para `ResponseEntity<?>` para permitir corpo vazio (`204 No Content`) no sucesso e mensagem textual (`404 Not Found`) quando o ID não for encontrado.

---

## Etapa 5 — Criação da Interface Web (HTML, CSS e JavaScript)

### Prompt 7
> "Atue como um desenvolvedor Front-end Sênior. Preciso criar uma interface web simples, limpa e responsiva em HTML, CSS e JavaScript puro (Vanilla JS com `fetch`) para consumir minha API REST em Spring Boot de cadastro de empresas de um escritório de contabilidade. Os arquivos ficarão em `src/main/resources/static/` para abrir em `http://localhost:8080`. O contrato da API usa `/api/empresas` com os campos `razaoSocial`, `cnpj`, `email` e `regimeTributario` (`MEI`, `SIMPLES_NACIONAL`, `LUCRO_PRESUMIDO`, `LUCRO_REAL`), retornando status `201`, `200`, `204`, `400`, `404` e `409`. Gere o formulário de cadastro/edição, filtro/busca, tabela com ações e tratamento visual das mensagens de erro."

- **Resultado:** O agente gerou a interface completa (`index.html`, `styles.css`, `app.js`, `config.js` e assets). Copiei os arquivos para `src/main/resources/static/` e validei todo o fluxo CRUD diretamente pelo navegador.

---

## Links de referência (opcional)
- Se desejar anexar o link público da conversa sem imagens, cole-o aqui antes do `git push`.