// Unico ponto de contato com o backend REST. Todo retorno do backend traz
// "status" ("sucesso" ou "erro") e, em caso de erro, "mensagem".
const BASE_URL = import.meta.env.VITE_API_URL ?? '/api'

const MENSAGEM_SEM_SERVIDOR = 'Não foi possível comunicar com o servidor. Verifique se o backend está no ar.'

async function chamar(caminho, opcoes = {}) {
  let resposta
  try {
    resposta = await fetch(BASE_URL + caminho, {
      headers: { 'Content-Type': 'application/json' },
      ...opcoes,
    })
  } catch {
    throw new Error(MENSAGEM_SEM_SERVIDOR)
  }

  let corpo = null
  try {
    corpo = await resposta.json()
  } catch {
    corpo = null
  }

  if (!resposta.ok || corpo?.status === 'erro') {
    throw new Error(corpo?.mensagem ?? `Erro ${resposta.status} ao comunicar com o servidor.`)
  }
  return corpo
}

const enviar = (metodo, dados) => ({ method: metodo, body: JSON.stringify(dados) })

// Autenticacao: devolve { autenticado: true|false, nome? }.
export const autenticar = (login, senha) => chamar('/autenticacao', enviar('POST', { login, senha }))

export const trocarSenha = (login, senhaAtual, novaSenha) =>
  chamar('/clientes/troca-senha', enviar('POST', { login, senhaAtual, novaSenha }))

export const cadastrarCliente = (dados) => chamar('/clientes', enviar('POST', dados))

export const cadastrarServico = (dados) => chamar('/servicos', enviar('POST', dados))

export async function consultarServicos() {
  return (await chamar('/servicos')).servicos
}

export async function lerSolicitacoes(login) {
  return (await chamar(`/solicitacoes?login=${encodeURIComponent(login)}`)).solicitacoes
}

export const atualizarSolicitacoes = (login, solicitacoes) =>
  chamar('/solicitacoes', enviar('PUT', { login, solicitacoes }))
