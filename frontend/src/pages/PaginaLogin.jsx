import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'
import { autenticar } from '../api/inovatecApi'
import { errosDeEmail } from '../utils/validacoes'
import CabecalhoSimples from '../components/CabecalhoSimples'
import CampoFormulario from '../components/CampoFormulario'
import LinkPagina from '../components/LinkPagina'
import Mensagem from '../components/Mensagem'

export default function PaginaLogin() {
  const { entrar, irParaInicio } = useApp()
  const [login, setLogin] = useState('')
  const [senha, setSenha] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [usuarioLogado, setUsuarioLogado] = useState(null)
  // Muda a "key" do campo de login para remonta-lo: o autoFocus devolve o foco a ele (sem usar o DOM).
  const [chaveFoco, setChaveFoco] = useState(0)

  // Depois do login bem-sucedido, mostra a mensagem por instantes e vai para a pagina de conteudo.
  useEffect(() => {
    if (usuarioLogado === null) {
      return undefined
    }
    const temporizador = setTimeout(() => {
      entrar(usuarioLogado)
      irParaInicio()
    }, 1200)
    return () => clearTimeout(temporizador)
  }, [usuarioLogado, entrar, irParaInicio])

  async function aoEnviar(evento) {
    evento.preventDefault()

    const erros = [...errosDeEmail(login), ...(senha === '' ? ['A senha deve ser preenchida.'] : [])]
    if (erros.length > 0) {
      setFeedback({ tipo: 'erro', lista: erros })
      return
    }

    setEnviando(true)
    try {
      const resposta = await autenticar(login.trim(), senha)
      if (resposta.autenticado) {
        setFeedback({ tipo: 'sucesso', texto: 'Validação realizada com sucesso. Login efetuado!' })
        setUsuarioLogado({ login: login.trim(), nome: resposta.nome })
      } else {
        setFeedback({ tipo: 'erro', texto: 'Login ou senha inválidos.' })
      }
    } catch (erro) {
      setFeedback({ tipo: 'erro', texto: erro.message })
    } finally {
      setEnviando(false)
    }
  }

  function limpar() {
    setLogin('')
    setSenha('')
    setFeedback(null)
    setChaveFoco((chave) => chave + 1)
  }

  return (
    <>
      <CabecalhoSimples />
      <main className="pagina-form">
        <section>
          <h1>Login de clientes</h1>

          <form onSubmit={aoEnviar} noValidate>
            <CampoFormulario
              key={chaveFoco}
              id="login"
              rotulo="Login (e-mail)"
              valor={login}
              aoMudar={setLogin}
              autoFocus
              autoComplete="username"
            />
            <CampoFormulario
              id="senha"
              rotulo="Senha"
              tipo="password"
              valor={senha}
              aoMudar={setSenha}
              autoComplete="current-password"
            />

            <div className="acoes">
              <button type="submit" className="botao botao-primario" disabled={enviando || usuarioLogado !== null}>
                {enviando ? 'Entrando...' : 'Realizar Login'}
              </button>
              <button type="button" className="botao botao-secundario" onClick={limpar}>
                Limpar
              </button>
            </div>

            <Mensagem feedback={feedback} />
          </form>

          <div className="links-auxiliares">
            <LinkPagina destino="trocaSenha">Alterar senha (senha atual necessária)</LinkPagina>
            <LinkPagina destino="cadastro">Ainda não sou cliente: fazer cadastro</LinkPagina>
          </div>
        </section>
      </main>
    </>
  )
}
