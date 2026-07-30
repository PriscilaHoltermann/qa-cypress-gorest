# Automação de Testes de API com Cypress — GoRest

Projeto desenvolvido para automatizar cenários de testes da API pública GoRest utilizando Cypress.

## Objetivo

Validar os principais comportamentos da API de usuários, incluindo autenticação, operações CRUD, paginação, filtros, encadeamento de chamadas e regras de validação.

## Tecnologias

- Node.js
- JavaScript
- Cypress
- API GoRest
- Git

## Pré-requisitos

- Node.js e npm instalados
- Token de acesso válido da GoRest

## Instalação

Clone o repositório e instale as dependências:

```bash
npm install
```

## Configuração do token

Na raiz do projeto, copie o arquivo:

```text
cypress.env.example.json
```

Renomeie a cópia para:

```text
cypress.env.json
```

Preencha o token:

```json
{
  "gorestToken": "insira_seu_token_aqui"
}
```

O arquivo `cypress.env.json` está protegido pelo `.gitignore` e não deve ser versionado.

## Execução

Executar a suíte principal:

```bash
npm test
```

Abrir o Cypress em modo interativo:

```bash
npm run cy:open
```

Executar todas as especificações em modo headless:

```bash
npm run cy:run
```

## Cenários automatizados

1. Autenticação válida e consulta de usuários
2. Autenticação com token inválido
3. Criação de usuário com dados dinâmicos
4. Consulta e atualização parcial de usuário
5. Paginação e filtro por status
6. Encadeamento entre criação de usuário, criação de post e consulta relacionada
7. Remoção de usuário e validação pós-exclusão
8. Validação de e-mail duplicado
9. Validação de campo obrigatório vazio

## Estratégia de testes

Os testes foram desenvolvidos considerando:

- dados dinâmicos para evitar conflitos entre execuções;
- independência entre os cenários;
- remoção dos registros criados durante os testes;
- validação dos códigos HTTP e dos dados essenciais da resposta;
- tratamento controlado de respostas de erro com `failOnStatusCode: false`;
- ausência de dependência de IDs ou dados públicos fixos;
- centralização das chamadas recorrentes por meio do comando customizado `cy.apiRequest`;
- armazenamento seguro do token fora do controle de versão.

As validações evitam comparações excessivamente rígidas com mensagens completas da API, reduzindo fragilidade sem comprometer a verificação das regras de negócio.

## Estratégia BDD e rastreabilidade

A automação permanece implementada diretamente no Cypress para evitar dependências desnecessárias. Os nove cenários automatizados também estão documentados em formato BDD para facilitar a compreensão, a comunicação e a rastreabilidade.

```gherkin
Cenário: Autenticar e consultar a lista de usuários
  Dado que possuo um token de autenticação válido
  Quando envio uma requisição para consultar os usuários
  Então a API deve retornar o status 200
  E deve retornar uma lista de usuários
  E cada usuário deve possuir os campos essenciais
  E a resposta deve apresentar informações de paginação
```

```gherkin
Cenário: Rejeitar uma autenticação com token inválido
  Dado que informo um token de autenticação inválido
  Quando envio uma requisição para consultar os usuários
  Então a API deve retornar o status 401
  E deve apresentar uma mensagem informando a falha de autenticação
```

```gherkin
Cenário: Criar usuário com dados dinâmicos
  Dado que possuo um token válido
  E preparo dados únicos para um novo usuário
  Quando envio a requisição de criação
  Então a API deve retornar o status 201
  E os dados retornados devem corresponder aos dados enviados
  E o usuário criado deve ser removido ao final do teste
```

```gherkin
Cenário: Consultar e atualizar parcialmente um usuário
  Dado que criei um usuário com dados únicos
  Quando consulto esse usuário pelo identificador
  Então a API deve retornar os dados cadastrados
  Quando altero somente o status do usuário
  Então a API deve retornar o status 200
  E deve atualizar o status informado
  E deve preservar os demais dados do usuário
  E o usuário criado deve ser removido ao final do teste
```

```gherkin
Cenário: Consultar usuários utilizando paginação e filtro
  Dado que desejo consultar usuários ativos
  Quando envio a requisição informando a primeira página
  E limito o resultado a cinco registros
  E aplico o filtro de status ativo
  Então a API deve retornar o status 200
  E deve retornar no máximo cinco usuários
  E todos os usuários retornados devem possuir status ativo
  E os cabeçalhos devem corresponder à página e ao limite informados
```

```gherkin
Cenário: Encadear a criação de usuário e post
  Dado que criei um usuário com dados únicos
  Quando crio um post associado a esse usuário
  Então a API deve retornar o post com o identificador do usuário
  Quando consulto os posts associados ao usuário
  Então o post criado deve estar presente na resposta
  E o post deve manter o título e o conteúdo enviados
  E os registros criados devem ser removidos ao final do teste
```

```gherkin
Cenário: Remover usuário e validar a exclusão
  Dado que existe um usuário criado para o teste
  Quando envio a requisição de exclusão
  Então a API deve retornar o status 204
  E uma nova consulta ao usuário deve retornar o status 404
```

```gherkin
Cenário: Rejeitar a criação de usuário com nome obrigatório vazio
  Dado que preparo os dados de um usuário sem preencher o nome
  Quando envio a requisição de criação
  Então a API deve retornar o status 422
  E deve apresentar uma falha de validação para o campo nome
```

```gherkin
Cenário: Impedir a criação com e-mail duplicado
  Dado que existe um usuário cadastrado
  Quando tento criar outro usuário com o mesmo e-mail
  Então a API deve retornar o status 422
  E deve informar uma falha de validação no campo de e-mail
```

## Estrutura do projeto

```text
qa-cypress-gorest/
├── cypress/
│   ├── e2e/
│   │   └── api/
│   │       ├── authentication.cy.js
│   │       ├── integrated-flow.cy.js
│   │       ├── users-crud.cy.js
│   │       └── users-query-validation.cy.js
│   └── support/
│       ├── commands.js
│       └── e2e.js
├── cypress.config.js
├── cypress.env.example.json
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Evidências

A execução completa da suíte deve apresentar:

```text
9 tests
9 passing
```

As evidências básicas da execução serão armazenadas no projeto sem expor informações sensíveis.

## Segurança

Tokens, credenciais, arquivos de ambiente, chaves, certificados, relatórios locais e artefatos gerados pelo Cypress estão protegidos pelo `.gitignore`.

Nenhum segredo deve ser inserido diretamente no código ou publicado no repositório.