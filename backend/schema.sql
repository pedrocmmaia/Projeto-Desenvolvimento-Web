-- Cliente: dados do cliente, login (e-mail, unico) e senha (guardada com hash).
CREATE TABLE IF NOT EXISTS cliente (
  id              BIGSERIAL    PRIMARY KEY,
  login           VARCHAR(150) NOT NULL UNIQUE,
  senha           VARCHAR(200) NOT NULL,
  nome            VARCHAR(150) NOT NULL,
  cpf             VARCHAR(14)  NOT NULL,
  data_nascimento DATE         NOT NULL,
  telefone        VARCHAR(20),
  estado_civil    VARCHAR(20)  NOT NULL,
  escolaridade    VARCHAR(30)  NOT NULL
);

-- Servico de TI: chave primaria inteira de autoincremento.
CREATE TABLE IF NOT EXISTS servico_ti (
  id         SERIAL        PRIMARY KEY,
  nome       VARCHAR(150)  NOT NULL,
  preco      NUMERIC(12,2) NOT NULL CHECK (preco >= 0),
  prazo_dias INTEGER       NOT NULL CHECK (prazo_dias >= 0)
);

-- Solicitacao de servico de TI: duas chaves estrangeiras (servico e cliente).
CREATE TABLE IF NOT EXISTS solicitacao_servico (
  id            BIGSERIAL     PRIMARY KEY,
  numero        INTEGER       NOT NULL,
  data_pedido   DATE          NOT NULL,
  status        VARCHAR(30)   NOT NULL,
  preco_cobrado NUMERIC(12,2) NOT NULL CHECK (preco_cobrado >= 0),
  data_prevista DATE          NOT NULL,
  servico_id    INTEGER       NOT NULL REFERENCES servico_ti (id),
  cliente_id    BIGINT        NOT NULL REFERENCES cliente (id)
);
