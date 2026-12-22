# financial_project

API REST para um aplicativo de planejamento financeiro. O projeto utiliza Node.js, Express e PostgreSQL.

## Requisitos

- Node.js
- npm
- Banco PostgreSQL

## Configuração

1. Instale as dependências:

```bash
npm install
```

2. Crie um arquivo `.env` na raiz do projeto com as variáveis abaixo:

```env
PORT=3000
SQLCONNECT=postgresql://usuario:senha@host:porta/banco
SALT=10
```

- `PORT`: porta em que o servidor será iniciado. O padrão é `3000`.
- `SQLCONNECT`: string de conexão PostgreSQL usada pelo módulo `pg`.
- `SALT`: custo usado pelo `bcryptjs` para gerar o hash da senha. Deve ser um número inteiro.

3. Inicie a API:

```bash
npm start
```

Para desenvolvimento com reinicialização automática:

```bash
npm run dev
```

A API fica disponível em `http://localhost:3000` por padrão.

## Recursos

Todas as rotas desta API estão agrupadas abaixo do prefixo:

```text
/api/v1/data
```

O servidor aceita JSON com `Content-Type: application/json`.

## Endpoints

### Listar categorias

```http
GET /api/v1/data/categorias
```

Retorna todas as linhas da tabela `PROD.DIM_CATEGORIA`.

#### Resposta de sucesso

- Status: `200 OK`
- Corpo: array de objetos. Os campos dependem das colunas da tabela `PROD.DIM_CATEGORIA`.

```json
[
  {
    "id": 1,
    "nome": "Alimentação"
  }
]
```

O exemplo acima é ilustrativo; a estrutura real corresponde às colunas retornadas pelo PostgreSQL.

#### Resposta de erro

- Status: `500 Internal Server Error`

```json
{
  "erro": "Falha ao trazer os dados de categoria"
}
```

### Cadastrar usuário

```http
POST /api/v1/data/signup
```

Verifica se o e-mail já está cadastrado e, quando não estiver, insere o usuário em `PROD.DIM_USUARIOS`. A senha é armazenada como hash gerado pelo `bcryptjs`.

#### Corpo da requisição

```json
{
  "nome": "Gabriel",
  "email": "gabriel@example.com",
  "senha": "senha123"
}
```

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `nome` | string | Sim | Nome do usuário |
| `email` | string | Sim | E-mail usado como identificador |
| `senha` | string | Sim | Senha em texto plano na requisição |

#### Respostas

Cadastro realizado:

- Status: `200 OK`

```json
{
  "sucess": "cadastrado com sucesso"
}
```

Usuário já cadastrado:

- Status: `500 Internal Server Error`

```json
{
  "erro": "usuario ja cadastrado"
}
```

Falha ao pesquisar o usuário:

- Status: `500 Internal Server Error`

```json
{
  "erro": "Nao foi possivel pesquisar o usuario"
}
```

Falha ao cadastrar:

- Status: `500 Internal Server Error`

```json
{
  "erro": "Erro na hora de cadastrar o usuario"
}
```

### Autenticar usuário

```http
POST /api/v1/data/signin
```

Busca o usuário pelo e-mail em `PROD.DIM_USUARIOS` e compara a senha enviada com o hash armazenado.

#### Corpo da requisição

```json
{
  "email": "gabriel@example.com",
  "senha": "senha123"
}
```

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `email` | string | Sim | E-mail cadastrado |
| `senha` | string | Sim | Senha do usuário |

#### Respostas

Autenticação realizada:

- Status: `200 OK`
- Content-Type: `text/plain`

```text
logado
```

Usuário não encontrado:

- Status: `500 Internal Server Error`

```json
{
  "erro": "Nao achado o usuario"
}
```

Senha inválida:

- Status: `401 Unauthorized`

```json
{
  "Nao Autorizado": "Senha nao autorizada"
}
```

## Resumo dos endpoints

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/v1/data/categorias` | Lista as categorias cadastradas |
| `POST` | `/api/v1/data/signup` | Cadastra um novo usuário |
| `POST` | `/api/v1/data/signin` | Autentica um usuário pelo e-mail e senha |
