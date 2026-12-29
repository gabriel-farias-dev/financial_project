-- Tables

CREATE TABLE PROD.DIM_USUARIOS (
  ID SERIAL PRIMARY KEY,
  NOME TEXT,
  EMAIL TEXT UNIQUE,
  PASSWORD TEXT,
  criado_em TIMESTAMP default now()
)

CREATE TABLE PROD.DIM_MESES (
  id serial PRIMARY KEY,
  MES_REFERENCIA DATE,
  usuario_id int references prod.dim_usuarios (id)
);

CREATE TABLE prod.dim_categoria (
  id serial PRIMARY KEY,
  nome_categoria text,
  tipo text,
  fixa boolean,
  essencial boolean,
  ordem integer
);

CREATE TABLE prod.dim_pessoas (
    id serial PRIMARY KEY,
    usuario_id int references PROD.dim_usuarios (ID),
    nome text,
    criado_em timestamp default now()
);

INSERT INTO categorias (id, nome_categoria, tipo, fixa, essencial, ordem) VALUES
  ('Receitas',                                    'receita',      NULL,  NULL,  1),
  ('Despesas fixas essenciais',                   'despesa',      TRUE,  TRUE,  2),
  ('Despesas fixas não essenciais (assinaturas)', 'despesa',      TRUE,  FALSE, 3),
  ('Despesas variáveis essenciais',               'despesa',      FALSE, TRUE,  4),
  ('Despesas variáveis não essenciais',           'despesa',      FALSE, FALSE, 5),
  ('Investimentos',                               'investimento', NULL,  NULL,  6);

CREATE TABLE PROD.DIM_ITENS (
    ID SERIAL PRIMARY KEY,
    USUARIO_ID int REFERENCES PROD.DIM_USUARIOS (ID),
    CATEGORIA_ID int REFERENCES PROD.dim_categoria (ID),
    PESSOA int REFERENCES PROD.DIM_PESSOAS (ID),
    nome_item text,
    valor_padrao text,
    ativo,
    criado_em TIMESTAMP default now(),
    atualizado_em timestamp default now()
);

CREATE TABLE PROD.FATO_LANCAMENTOS (
    id serial PRIMARY key,
    MES_ID INT REFERENCES PROD.DIM_MESES(ID) not null,
    ITEM_ID INT REFERENCES PROD.DIM_ITENS (ID) not null,
    PESSOA_ID INT REFERENCES PROD.DIM_PESSOAS (ID) not null,
    VALOR FLOAT not null,
    DATA DATE,
    DESCRICAO TEXT,
    CRIADO_EM TIMESTAMP DEFAULT NOW()
);

CREATE TABLE PROD.DIM_ORCAMENTOS (
    ID SERIAL PRIMARY KEY,
    MES_ID INT REFERENCES PROD.DIM_MESES (ID),
    ITEM_ID INT REFERENCES PROD.DIM_ITENS (ID),
    VALOR_ORCADO FLOAT,
    CRIADO_EM TIMESTAMP DEFAULT NOW(),
    ATUALIZADO_EM TIMESTAMP DEFAULT NOW()
);

ALTER TABLE PROD.DIM_ORCAMENTOS
ADD CONSTRAINT const_unique_mesitem UNIQUE (mes_id, item_id);

CREATE TABLE PROD.DIM_EVENTOS (
    ID SERIAL PRIMARY KEY,
    MES_ID INT REFERENCES PROD.DIM_MESES (ID),
    PESSOA_ID INT REFERENCES PROD.DIM_PESSOAS (ID),
    NOME TEXT,
    DATA DATE,
    CRIADO_EM TIMESTAMP DEFAULT NOW(),
    ATUALIZADO_EM TIMESTAMP DEFAULT NOW()
)

alter table prod.dim_pessoas add ativo boolean default TRUE;