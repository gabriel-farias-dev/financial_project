# Estrutura do banco

Documentação das tabelas criadas em [`sqls_create_tables.sql`](./sqls_create_tables.sql). O banco é PostgreSQL e todas as tabelas ficam no schema `prod`.

O modelo separa **dimensões**, que descrevem (quem, o quê, qual tipo), de **fatos**, que registram o que foi planejado e o que aconteceu em cada mês. O orçado fica em `dim_orcamentos` e o realizado em `fato_lancamentos`. Totais e diferenças não são gravados: saem de query.

## Visão geral

| Tabela | Papel | O que é 1 linha |
| --- | --- | --- |
| `dim_usuarios` | Dimensão | Uma conta de login |
| `dim_meses` | Dimensão | Um mês de um usuário |
| `dim_categoria` | Dimensão | Um grupo de receita, despesa ou investimento |
| `dim_pessoas` | Dimensão | Uma pessoa ligada a um usuário |
| `dim_itens` | Dimensão | Algo que se repete todo mês, como "Aluguel" ou "Mercado" |
| `dim_orcamentos` | Fato (planejado) | O valor planejado para um item em um mês |
| `fato_lancamentos` | Fato (realizado) | Um movimento real de dinheiro |
| `dim_eventos` | Fato sem valor | Um evento do mês |

`dim_orcamentos` e `dim_eventos` têm o prefixo `dim_`, mas no modelo cumprem o papel de fato.

## Relações

```mermaid
erDiagram
  dim_usuarios ||--o{ dim_meses : possui
  dim_usuarios ||--o{ dim_pessoas : possui
  dim_usuarios ||--o{ dim_itens : possui
  dim_categoria ||--o{ dim_itens : classifica
  dim_pessoas ||--o{ dim_itens : "responsável"
  dim_meses ||--o{ dim_orcamentos : planeja
  dim_itens ||--o{ dim_orcamentos : planejado
  dim_meses ||--o{ fato_lancamentos : registra
  dim_itens ||--o{ fato_lancamentos : realizado
  dim_pessoas ||--o{ fato_lancamentos : pagou
  dim_meses ||--o{ dim_eventos : contem
  dim_pessoas ||--o{ dim_eventos : participa
```

## Ordem de criação

Uma tabela só pode ser criada depois das que ela referencia:

1. Schema `prod`
2. `dim_usuarios` e `dim_categoria`
3. `dim_meses` e `dim_pessoas`
4. `dim_itens`
5. `dim_orcamentos`, `fato_lancamentos` e `dim_eventos`

O seed de `dim_categoria` pode rodar a qualquer momento depois do passo 2.

## Antes de executar o script

O arquivo ainda não roda do início ao fim em um banco vazio. Falta:

- [ ] Criar o schema antes das tabelas: `CREATE SCHEMA IF NOT EXISTS prod;`
- [ ] Colocar `;` no fim do `CREATE TABLE PROD.DIM_USUARIOS`
- [ ] Corrigir o seed: a tabela é `prod.dim_categoria` (está `categorias`), e a lista de colunas inclui `id`, mas os valores não
- [ ] Definir o tipo da coluna `ativo` em `dim_itens` (`BOOLEAN` no modelo)

## Tabelas

Só as chaves primárias são obrigatórias. As demais colunas aceitam nulo, porque o script não usa `NOT NULL`. As chaves estrangeiras não definem `ON DELETE`, então o banco impede apagar um registro que esteja em uso.

### dim_usuarios

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | SERIAL | Chave primária |
| `nome` | TEXT | |
| `email` | TEXT | Único |
| `password` | TEXT | Hash gerado pelo `bcryptjs`, nunca a senha em texto puro |
| `criado_em` | TIMESTAMP | Padrão `now()` |

### dim_meses

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | SERIAL | Chave primária |
| `mes_referencia` | DATE | Por convenção, o dia 1 do mês (`2027-01-01`) |
| `usuario_id` | INT | Referencia `dim_usuarios.id` |

O mês é o de competência: uma compra de 28/12 que cai na fatura de janeiro pertence a janeiro.

### dim_categoria

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | SERIAL | Chave primária |
| `nome_categoria` | TEXT | |
| `tipo` | TEXT | `receita`, `despesa` ou `investimento` |
| `fixa` | BOOLEAN | Só para despesas; nulo nos outros tipos |
| `essencial` | BOOLEAN | Só para despesas; nulo nos outros tipos |
| `ordem` | INTEGER | Ordem de exibição |

Dados iniciais:

| `ordem` | `nome_categoria` | `tipo` | `fixa` | `essencial` |
| --- | --- | --- | --- | --- |
| 1 | Receitas | receita | | |
| 2 | Despesas fixas essenciais | despesa | sim | sim |
| 3 | Despesas fixas não essenciais (assinaturas) | despesa | sim | não |
| 4 | Despesas variáveis essenciais | despesa | não | sim |
| 5 | Despesas variáveis não essenciais | despesa | não | não |
| 6 | Investimentos | investimento | | |

### dim_pessoas

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | SERIAL | Chave primária |
| `usuario_id` | INT | Referencia `dim_usuarios.id` |
| `nome` | TEXT | |
| `criado_em` | TIMESTAMP | Padrão `now()` |

### dim_itens

O catálogo do que se repete mês a mês. O item é cadastrado uma vez e reaproveitado nos meses seguintes.

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | SERIAL | Chave primária |
| `usuario_id` | INT | Referencia `dim_usuarios.id` |
| `categoria_id` | INT | Referencia `dim_categoria.id` |
| `pessoa` | INT | Referencia `dim_pessoas.id`. Responsável pelo item |
| `nome_item` | TEXT | |
| `valor_padrao` | TEXT | Sugestão de valor orçado ao criar um mês |
| `ativo` | sem tipo no script | Indica se o item ainda é usado |
| `criado_em` | TIMESTAMP | Padrão `now()` |
| `atualizado_em` | TIMESTAMP | Padrão `now()` |

### dim_orcamentos

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | SERIAL | Chave primária |
| `mes_id` | INT | Referencia `dim_meses.id` |
| `item_id` | INT | Referencia `dim_itens.id` |
| `valor_orcado` | FLOAT | Valor planejado para o item no mês |
| `criado_em` | TIMESTAMP | Padrão `now()` |
| `atualizado_em` | TIMESTAMP | Padrão `now()` |

### fato_lancamentos

Cada movimento é uma linha nova. Três compras no mercado no mesmo mês são três linhas, e o realizado é a soma delas.

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `mes_id` | INT | Referencia `dim_meses.id`. Mês da fatura |
| `item_id` | INT | Referencia `dim_itens.id` |
| `pessoa_id` | INT | Referencia `dim_pessoas.id`. Quem pagou ou recebeu |
| `valor` | FLOAT | Valor do movimento |
| `data` | DATE | Dia real da compra, que pode ser de outro mês |
| `descricao` | TEXT | |
| `criado_em` | TIMESTAMP | Padrão `now()` |

Esta tabela não tem chave primária.

### dim_eventos

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | SERIAL | Chave primária |
| `mes_id` | INT | Referencia `dim_meses.id` |
| `pessoa_id` | INT | Referencia `dim_pessoas.id`. Participante |
| `nome` | TEXT | |
| `data` | DATE | Pode ficar nula quando não há dia definido |
| `criado_em` | TIMESTAMP | Padrão `now()` |
| `atualizado_em` | TIMESTAMP | Padrão `now()` |

`atualizado_em` só recebe o valor inicial. O banco não o altera em um `UPDATE`, então a API precisa enviá-lo.
