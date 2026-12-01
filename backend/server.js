import express from 'express'
import cors from 'cors'
import pg from 'pg'
import crypto from 'node:crypto'
import { readFileSync } from 'node:fs'

// DATE vem como texto "AAAA-MM-DD"; NUMERIC e BIGINT viram numeros.
pg.types.setTypeParser(1082, (valor) => valor)
pg.types.setTypeParser(1700, (valor) => parseFloat(valor))
pg.types.setTypeParser(20, (valor) => Number(valor))

const PORTA = process.env.PORT || 8080
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://app:app123@localhost:5432/inovatec',
})

// ---------- Funcionalidades (regras de negocio) ----------

function gerarHash(senha) {
  const sal = crypto.randomBytes(16).toString('hex')
  return `${sal}:${crypto.scryptSync(senha, sal, 64).toString('hex')}`
}

function senhaConfere(senha, armazenada) {
  const [sal, hash] = armazenada.split(':')
  const calculado = crypto.scryptSync(senha, sal, 64)
  return crypto.timingSafeEqual(calculado, Buffer.from(hash, 'hex'))
}

async function buscarClientePorLogin(login, executor = pool) {
  const { rows } = await executor.query('SELECT * FROM cliente WHERE login = $1', [login])
  return rows[0] ?? null
}

// Autenticacao: le o cliente por login e compara a senha. Retorna o cliente ou null.
async function autenticar(login, senha) {
  if (typeof login !== 'string' || typeof senha !== 'string') return null
  const cliente = await buscarClientePorLogin(login.trim())
  return cliente && senhaConfere(senha, cliente.senha) ? cliente : null
}

class ErroDeNegocio extends Error {
  constructor(mensagem, status = 400) {
    super(mensagem)
    this.status = status
  }
}

async function trocarSenha(login, senhaAtual, novaSenha) {
  const cliente = await autenticar(login, senhaAtual)
  if (!cliente) throw new ErroDeNegocio('Login ou senha atual inválidos.', 401)
  if (typeof novaSenha !== 'string' || novaSenha === '') throw new ErroDeNegocio('Informe a nova senha.')
  if (novaSenha === senhaAtual) throw new ErroDeNegocio('A nova senha deve ser diferente da senha atual.')
  await pool.query('UPDATE cliente SET senha = $1 WHERE id = $2', [gerarHash(novaSenha), cliente.id])
}

async function cadastrarCliente(dados) {
  const login = typeof dados?.login === 'string' ? dados.login.trim() : ''
  if (await buscarClientePorLogin(login)) {
    throw new ErroDeNegocio('Já existe um cadastro com este e-mail. Use outro e-mail ou acesse o login.', 409)
  }
  await pool.query(
    `INSERT INTO cliente (login, senha, nome, cpf, data_nascimento, telefone, estado_civil, escolaridade)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [login, gerarHash(String(dados.senha ?? '')), dados.nome, dados.cpf, dados.dataNascimento,
      dados.telefone || null, dados.estadoCivil, dados.escolaridade],
  )
}

async function cadastrarServico(dados) {
  const nome = typeof dados?.nome === 'string' ? dados.nome.trim() : ''
  const preco = Number(dados?.preco)
  const prazo = Number(dados?.prazo)
  if (nome === '') throw new ErroDeNegocio('Informe o nome do serviço.')
  if (dados?.preco === '' || dados?.preco == null || Number.isNaN(preco) || preco < 0) {
    throw new ErroDeNegocio('Informe um preço válido (número maior ou igual a zero).')
  }
  if (dados?.prazo === '' || dados?.prazo == null || !Number.isInteger(prazo) || prazo < 0) {
    throw new ErroDeNegocio('Informe um prazo válido (número inteiro de dias).')
  }
  await pool.query('INSERT INTO servico_ti (nome, preco, prazo_dias) VALUES ($1, $2, $3)', [nome, preco, prazo])
}

async function consultarServicos() {
  const { rows } = await pool.query('SELECT id, nome, preco, prazo_dias FROM servico_ti ORDER BY id')
  return rows.map((r) => ({ id: r.id, nome: r.nome, preco: r.preco, prazo: r.prazo_dias }))
}

async function consultarSolicitacoes(login) {
  const cliente = await buscarClientePorLogin(String(login ?? '').trim())
  if (!cliente) throw new ErroDeNegocio('Cliente não encontrado.', 404)
  const { rows } = await pool.query(
    `SELECT s.numero, s.data_pedido, s.status, s.preco_cobrado, s.data_prevista, s.servico_id, t.nome AS servico
       FROM solicitacao_servico s JOIN servico_ti t ON t.id = s.servico_id
      WHERE s.cliente_id = $1
      ORDER BY s.data_pedido, s.numero`,
    [cliente.id],
  )
  return rows.map((r) => ({
    numero: r.numero,
    dataPedido: r.data_pedido,
    servicoId: r.servico_id,
    servico: r.servico,
    status: r.status,
    preco: r.preco_cobrado,
    dataPrevista: r.data_prevista,
  }))
}

// Apaga todas as solicitacoes atuais do cliente e inclui as recebidas (tudo ou nada).
async function atualizarSolicitacoes(login, solicitacoes) {
  if (!Array.isArray(solicitacoes)) throw new ErroDeNegocio('A lista de solicitações é obrigatória.')
  const conexao = await pool.connect()
  try {
    await conexao.query('BEGIN')
    const cliente = await buscarClientePorLogin(String(login ?? '').trim(), conexao)
    if (!cliente) throw new ErroDeNegocio('Cliente não encontrado.', 404)
    await conexao.query('DELETE FROM solicitacao_servico WHERE cliente_id = $1', [cliente.id])
    for (const s of solicitacoes) {
      await conexao.query(
        `INSERT INTO solicitacao_servico (numero, data_pedido, status, preco_cobrado, data_prevista, servico_id, cliente_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [s.numero, s.dataPedido, s.status, s.preco, s.dataPrevista, s.servicoId, cliente.id],
      )
    }
    await conexao.query('COMMIT')
  } catch (erro) {
    await conexao.query('ROLLBACK')
    if (erro.code === '23503') throw new ErroDeNegocio('Uma das solicitações referencia um serviço de TI inexistente.')
    throw erro
  } finally {
    conexao.release()
  }
}

// ---------- Endpoints REST ----------

const app = express()
app.use(cors())
app.use(express.json())

// Todo retorno tem "status" ("sucesso" ou "erro") e, em caso de erro, "mensagem".
const rota = (funcao) => async (req, res) => {
  try {
    const dados = await funcao(req)
    res.json({ status: 'sucesso', ...dados })
  } catch (erro) {
    if (erro instanceof ErroDeNegocio) {
      return res.status(erro.status).json({ status: 'erro', mensagem: erro.message })
    }
    console.error(erro)
    res.status(500).json({ status: 'erro', mensagem: 'Erro interno do servidor.' })
  }
}

// Autenticacao: retorna true/false (e o nome do cliente, quando autenticado).
app.post('/api/autenticacao', async (req, res) => {
  try {
    const cliente = await autenticar(req.body?.login, req.body?.senha)
    res.json(cliente ? { autenticado: true, nome: cliente.nome } : { autenticado: false })
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ autenticado: false, status: 'erro', mensagem: 'Erro interno do servidor.' })
  }
})

app.post('/api/clientes/troca-senha', rota(async (req) => {
  await trocarSenha(req.body?.login, req.body?.senhaAtual, req.body?.novaSenha)
  return {}
}))

app.post('/api/clientes', rota(async (req) => {
  await cadastrarCliente(req.body)
  return {}
}))

app.post('/api/servicos', rota(async (req) => {
  await cadastrarServico(req.body)
  return {}
}))

app.get('/api/servicos', rota(async () => ({ servicos: await consultarServicos() })))

app.get('/api/solicitacoes', rota(async (req) => ({ solicitacoes: await consultarSolicitacoes(req.query.login) })))

app.put('/api/solicitacoes', rota(async (req) => {
  await atualizarSolicitacoes(req.body?.login, req.body?.solicitacoes)
  return {}
}))

async function iniciar() {
  await pool.query(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))
  const { rows } = await pool.query('SELECT COUNT(*)::int AS total FROM servico_ti')
  if (rows[0].total === 0) {
    await pool.query(`
      INSERT INTO servico_ti (nome, preco, prazo_dias) VALUES
        ('Suporte técnico remoto', 250.00, 2),
        ('Backup e recuperação de dados', 900.00, 5),
        ('Consultoria em TI', 1800.00, 7),
        ('Auditoria de segurança da informação', 3200.00, 10),
        ('Migração para a nuvem', 4800.00, 15),
        ('Desenvolvimento de sistema sob medida', 12000.00, 45)`)
  }
  app.listen(PORTA, () => console.log(`API Inovatec em http://localhost:${PORTA}/api`))
}

iniciar().catch((erro) => {
  console.error('Falha ao iniciar:', erro.message)
  process.exit(1)
})
