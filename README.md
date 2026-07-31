# Automação de Testes de API com Cypress — GoRest

Projeto de automação de testes desenvolvido para validar os principais comportamentos da API pública GoRest utilizando Cypress e JavaScript.

A solução cobre autenticação, operações CRUD, paginação, filtros, validações de negócio, encadeamento de requisições e geração automática de evidências em relatório HTML.

## Objetivo

Construir uma suíte de testes de API robusta, reutilizável e de fácil manutenção, evitando dependência de dados fixos e garantindo que os cenários possam ser executados repetidamente de forma consistente.

## Tecnologias

- Node.js
- JavaScript
- Cypress
- Cypress Mochawesome Reporter
- API GoRest
- Git

## Pré-requisitos

- Node.js e npm instalados
- Token de acesso válido da GoRest
- Git instalado para clonagem e versionamento

## Instalação

Clone o repositório:

```bash
git clone https://github.com/PriscilaHoltermann/qa-cypress-gorest.git
```

Acesse a pasta do projeto:

```bash
cd qa-cypress-gorest
```

Instale as dependências utilizando o arquivo de lock:

```bash
npm ci
```

Caso necessário, também é possível utilizar:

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

Preencha o arquivo com um token válido da GoRest:

```json
{
  "gorestToken": "insira_seu_token_aqui"
}
```

O arquivo `cypress.env.json` contém o token real e está protegido pelo `.gitignore`. Ele não deve ser versionado ou compartilhado.

Somente o arquivo seguro `cypress.env.example.json` é mantido no repositório como modelo de configuração.

## Execução

### Executar a suíte principal

```bash
npm test
```

Esse comando executa todas as especificações localizadas em:

```text
cypress/e2e/api/*.cy.js
```

### Abrir o Cypress em modo interativo

```bash
npm run cy:open
```

### Executar todas as especificações em modo headless

```bash
npm run cy:run
```

## Relatório automatizado

Após a execução em modo headless, o `cypress-mochawesome-reporter` gera automaticamente um relatório HTML consolidado.

O relatório pode ser encontrado em:

```text
docs/evidencias/report/index.html
```

Para visualizar a evidência, abra o arquivo `index.html` no navegador.

O relatório apresenta:

- especificações executadas;
- cenários aprovados ou reprovados;
- duração de cada teste;
- resultado consolidado da suíte;
- detalhes de eventuais falhas.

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

## Organização e separação de responsabilidades

Os testes foram separados por responsabilidade para reduzir acoplamento e facilitar manutenção, localização de falhas e evolução da suíte.

| Arquivo | Responsabilidade |
|---|---|
| `authentication.cy.js` | Autenticação válida e inválida |
| `users-crud.cy.js` | Criação, consulta, atualização e remoção de usuários |
| `users-query-validation.cy.js` | Paginação, filtros e validações de negócio |
| `integrated-flow.cy.js` | Encadeamento de requisições entre usuários e posts |
| `commands.js` | Centralização das chamadas HTTP reutilizáveis |
| `cypress.config.js` | Configuração da API, execução e geração de relatórios |

Essa organização permite que novos cenários sejam adicionados sem concentrar todas as responsabilidades em um único arquivo.

## Estratégia de testes

A suíte foi desenvolvida considerando os seguintes princípios:

- geração de dados dinâmicos para evitar conflitos entre execuções;
- independência entre as especificações;
- ausência de dependência de IDs ou registros públicos fixos;
- captura dos identificadores retornados pela própria API;
- remoção dos registros criados durante os testes;
- validação dos códigos HTTP esperados;
- validação dos campos essenciais das respostas;
- cenários positivos, negativos e integrados;
- tratamento controlado de respostas de erro;
- centralização das chamadas recorrentes;
- proteção de tokens e arquivos de ambiente;
- geração automática de evidências.

As validações evitam comparações excessivamente rígidas com mensagens completas da API. Em cenários de erro, são verificados o status HTTP, o campo relacionado e a existência de uma mensagem, reduzindo fragilidade sem comprometer a validação da regra de negócio.

## Comando customizado

As chamadas recorrentes foram centralizadas no comando:

```javascript
cy.apiRequest()
```

O comando é responsável por configurar:

- método HTTP;
- endpoint;
- token Bearer;
- headers;
- query parameters;
- corpo da requisição;
- controle de falha por status HTTP.

Essa abstração reduz duplicidade e mantém os testes concentrados no comportamento esperado, sem esconder as validações específicas de cada cenário.

## Dados dinâmicos

Os usuários são criados com nomes e e-mails únicos, combinando timestamp e valor aleatório.

Exemplo conceitual:

```text
qa.1753912345678-4821@example.com
```

Essa estratégia evita colisões entre execuções locais, repetidas ou consecutivas.

## Limpeza de dados

Os cenários que criam registros também removem os respectivos dados ao final do fluxo.

Essa abordagem evita:

- acúmulo desnecessário de massa;
- interferência entre execuções;
- dependência de dados previamente existentes;
- falsos resultados provocados por registros antigos.

## Tratamento de cenários negativos

Para respostas de erro esperadas, é utilizado:

```javascript
failOnStatusCode: false
```

Essa configuração é aplicada somente nos cenários em que códigos como `401`, `404` ou `422` fazem parte do comportamento que deve ser validado.

Os demais testes continuam falhando automaticamente quando a API retorna um status inesperado.

## Estratégia BDD e rastreabilidade

A automação foi implementada diretamente no Cypress para evitar dependências adicionais sem necessidade.

Os nove cenários também estão documentados em formato BDD para facilitar compreensão, comunicação e rastreabilidade entre comportamento esperado e teste automatizado.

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
Cenário: Impedir a criação com e-mail duplicado
  Dado que existe um usuário cadastrado
  Quando tento criar outro usuário com o mesmo e-mail
  Então a API deve retornar o status 422
  E deve informar uma falha de validação no campo de e-mail
```

```gherkin
Cenário: Rejeitar a criação de usuário com nome obrigatório vazio
  Dado que preparo os dados de um usuário sem preencher o nome
  Quando envio a requisição de criação
  Então a API deve retornar o status 422
  E deve apresentar uma falha de validação para o campo nome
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
├── docs/
│   └── evidencias/
│       └── report/
│           └── index.html
├── cypress.config.js
├── cypress.env.example.json
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Evidências

A execução completa da suíte apresenta:

```text
4 specs
9 tests
9 passing
```

O projeto utiliza o `cypress-mochawesome-reporter` para gerar automaticamente uma evidência HTML consolidada após a execução.

O relatório pode ser acessado em:

```text
docs/evidencias/report/index.html
```

A geração da evidência não exige captura de tela ou intervenção manual.

Antes da publicação, o relatório deve ser revisado para confirmar que contém somente informações apropriadas para compartilhamento.

## Segurança

O projeto adota as seguintes medidas:

- token real armazenado fora do código;
- `cypress.env.json` protegido pelo `.gitignore`;
- arquivo de exemplo sem credenciais reais;
- ausência de secrets hardcoded;
- proteção de arquivos `.env`, chaves e certificados;
- ausência de token nos cenários automatizados;
- utilização de token inválido fictício no teste negativo;
- revisão das evidências antes do versionamento.

Nenhum token, segredo, credencial ou dado sensível deve ser inserido diretamente no código, no README, nos commits ou nas evidências publicadas.

## Decisões técnicas

### Cypress sem Cucumber

Os testes foram mantidos diretamente em Cypress para evitar dependências e configurações adicionais que não agregariam valor proporcional ao escopo do projeto.

A linguagem Gherkin foi utilizada no README como documentação de negócio e mecanismo de rastreabilidade, sem aumentar a complexidade da execução.

### Separação por domínio

Os cenários foram organizados em arquivos distintos de acordo com sua responsabilidade. Essa estrutura reduz acoplamento, melhora legibilidade e permite crescimento gradual da suíte.

### Validações essenciais

A suíte valida contratos e comportamentos relevantes sem depender integralmente de textos que podem sofrer pequenas alterações sem representar regressão funcional.

### Evidência automatizada

O relatório HTML é produzido pela própria execução, evitando evidências manuais e tornando o processo repetível.

## Resultado esperado

Ao executar:

```bash
npm test
```

o resultado esperado é:

```text
4 specs executadas
9 testes aprovados
0 testes reprovados
```

Além do resultado no terminal, o relatório HTML deve ser criado em:

```text
docs/evidencias/report/index.html
```

## Referências

- GoRest: `https://gorest.co.in/`
- Documentação GoRest: `https://gorest.co.in/docs`
- Bearer Token: `https://gorest.co.in/docs/bearer-tokens`
- Cypress: `https://www.cypress.io/`