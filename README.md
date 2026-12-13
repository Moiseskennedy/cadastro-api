# Cadastro de Empresas Clientes — Grupo Contabilizai

Sistema web desenvolvido para centralizar e organizar o cadastro de empresas clientes de um escritório de contabilidade, substituindo planilhas dispersas por uma API REST em **Java com Spring Boot**, banco de dados **PostgreSQL (Supabase)** e interface web integrada.

## Demonstração online

[Acesse a demonstração do Cadastro de Empresas](https://cadastro-api-iyud.onrender.com/)

A interface e a API estão hospedadas no Render. Após um período de inatividade, o primeiro acesso pode levar cerca de um minuto enquanto a aplicação inicia.

---

## O que foi construído

### Back-end (API REST)

- **Cadastro de Empresa (`POST /api/empresas`):** Valida obrigatoriedade e formato do CNPJ, padroniza o documento (removendo pontuação `. / -` e convertendo para caixa alta), impede duplicidade (`409 Conflict`) e salva no banco (`201 Created`).
- **Listagem Geral (`GET /api/empresas`):** Retorna todas as empresas cadastradas (`200 OK`).
- **Consulta Individual (`GET /api/empresas/{id}`):** Busca uma empresa específica pelo ID, retornando `404 Not Found` caso não exista.
- **Atualização de Dados (`PUT /api/empresas/{id}`):** Atualiza razão social, CNPJ, e-mail e regime tributário (`MEI`, `SIMPLES_NACIONAL`, `LUCRO_PRESUMIDO` ou `LUCRO_REAL`), permitindo manter o CNPJ da própria empresa e bloqueando conflitos com outros cadastros (`409 Conflict`).
- **Remoção (`DELETE /api/empresas/{id}`):** Exclui uma empresa pelo ID (`204 No Content`), retornando `404 Not Found` se o registro não existir.

### Front-end (Interface Web)

- Interface responsiva em **HTML5, CSS3 e JavaScript puro (Vanilla JS)** servida diretamente pelo Spring Boot (`src/main/resources/static/`).
- Formulário unificado de cadastro e edição, busca/filtro por razão social, CNPJ, e-mail ou regime tributário, e exclusão com confirmação.

### Documentação de Prompts

- Todo o histórico cronológico das interações com agentes de IA (incluindo erros encontrados e correções aplicadas) está documentado no arquivo [`PROMPTS.md`](./PROMPTS.md).

---

## Como rodar o projeto

### Pré-requisitos

- **Java 17** ou superior instalado.
- Conta gratuita no **Supabase** (ou uma instância PostgreSQL 15+).

### 1. Configurar o banco de dados no Supabase

Execute o script SQL abaixo no **SQL Editor** do Supabase para criar a tabela `empresa`:

```sql
CREATE TABLE public.empresa (
    id SERIAL PRIMARY KEY,
    razao_social VARCHAR(255) NOT NULL,
    cnpj VARCHAR(14) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL,
    regime_tributario VARCHAR(30) NOT NULL CHECK (
        regime_tributario IN ('MEI', 'SIMPLES_NACIONAL', 'LUCRO_PRESUMIDO', 'LUCRO_REAL')
    )
);
```

### 2. Configurar as variáveis de ambiente

Na raiz do projeto (ao lado do `pom.xml`), crie um arquivo chamado `.env` (já ignorado pelo `.gitignore`) com as credenciais do **Session Pooler** do Supabase:

```env
DB_URL=jdbc:postgresql://SEU_HOST_SUPABASE:5432/postgres?sslmode=require
DB_USER=SEU_USUARIO_SUPABASE
DB_PASSWORD=SUA_SENHA_SUPABASE
```

### 3. Executar a aplicação

No terminal, na raiz do projeto, execute o Maven Wrapper:

- **Windows (PowerShell/CMD):**

  ```powershell
  .\mvnw.cmd spring-boot:run
  ```

- **Linux / macOS:**

  ```bash
  ./mvnw spring-boot:run
  ```

Após aparecer `Started CadastroApiApplication`, acesse:

- **Interface Web:** `http://localhost:8080/`
- **Endpoint base da API:** `http://localhost:8080/api/empresas`

---

## Decisões técnicas e premissas assumidas

- **Arquitetura em camadas (`Controller` → `Service` → `Repository`):** Separar a camada HTTP das regras de negócio e do acesso a dados facilita a manutenção e garante que validações (como padronização e unicidade do CNPJ) sejam aplicadas independentemente de quem consome a API.
- **PostgreSQL gerenciado na nuvem (Supabase) com `ddl-auto=validate`:** Optei por criar a estrutura da tabela explicitamente via SQL (com restrição `UNIQUE` no CNPJ e `CHECK` nos regimes tributários) e configurar o Hibernate apenas para validar o esquema ao iniciar, garantindo integridade no banco e maior segurança em produção.
- **Credenciais externalizadas via `.env`:** Nenhum usuário ou senha foi versionado no código-fonte (`application.properties` lê variáveis de ambiente).
- **Exceções de negócio personalizadas:** Criação de `CnpjDuplicadoException` (`409 Conflict`) e `EmpresaNaoEncontradaException` (`404 Not Found`), além de `IllegalArgumentException` (`400 Bad Request`), evitando respostas genéricas `500 Internal Server Error` para erros previstos de validação.
- **Premissa sobre formato de CNPJ:** O sistema armazena o CNPJ padronizado (sem pontuação, 14 caracteres em caixa alta), aceitando tanto o formato numérico tradicional quanto o novo padrão alfanumérico, evitando duplicidade causada por diferenças de máscara (ex: `12.345.678/0001-95` vs `12345678000195`).
- **Front-end estático integrado ao Spring Boot:** Os arquivos HTML/CSS/JS foram hospedados em `src/main/resources/static/` para eliminar problemas de CORS e permitir testar toda a aplicação em uma única porta (`8080`).

---

## O que faria com mais tempo

- **DTOs e Bean Validation (`@Valid`):** Criar `EmpresaRequestDTO` e `EmpresaResponseDTO` (usando Java `record`) para desacoplar o contrato da API da entidade JPA e validar e-mail, campos obrigatórios e tamanho máximo diretamente via anotações (`@NotBlank`, `@Email`).
- **Global Exception Handler (`@RestControllerAdvice`):** Centralizar o tratamento de erros em uma única classe (incluindo captura de `DataIntegrityViolationException` para concorrência simultânea no banco) com payload de erro padronizado (timestamp, status, mensagem e caminho).
- **Testes automatizados:** Implementar testes unitários para o `EmpresaService` (JUnit 5 + Mockito) e testes de integração para o `EmpresaController` (MockMvc).
- **Paginação e filtros no back-end:** Adicionar `Pageable` no endpoint `GET /api/empresas` para suportar crescimento para milhares de empresas sem sobrecarregar a listagem.
- **Documentação interativa (Swagger / OpenAPI):** Adicionar `springdoc-openapi` para gerar documentação navegável dos endpoints.