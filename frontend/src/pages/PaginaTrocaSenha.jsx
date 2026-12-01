import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'
import { trocarSenha } from '../api/inovatecApi'
import { errosDeConfirmacao, errosDeEmail, errosDeSenha } from '../utils/validacoes'
import CabecalhoSimples from '../components/CabecalhoSimples'
import CampoFormulario from '../components/CampoFormulario'
import InstrucoesSenha from '../components/InstrucoesSenha'
import Mensagem from '../components/Mensagem'

export default function PaginaTrocaSenha() {
  const { voltar } = useApp()
  const [login, setLogin] = useState('')
  const [senhaAtual, setSenhaAtual] = useState('')
  const [novaSenha, setNovaSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [concluido, setConcluido] = useState(false)
  const [chaveFoco, setChaveFoco] = useState(0)

  // Troca concluida: mostra a mensagem por instantes e volta para a pagina anterior.
  useEffect(() => {
    if (!concluido) {
      return undefined
    }
    const temporizador = setTimeout(voltar, 1200)
    return () => clearTimeout(temporizador)
  }, [concluido, voltar])

  async function aoEnviar(evento) {
    evento.preventDefault()

    const erros = [
      ...errosDeEmail(login),
      ...(senhaAtual === '' ? ['A senha atual deve ser preenchida.'] : []),
      ...errosDeSenha(novaSenha),
      ...errosDeConfirmacao(novaSenha, confirmacao),
      ...(senhaAtual !== '' && novaSenha === senhaAtual ? ['A nova senha deve ser diferente da senha atual.'] : []),
    ]
    if (erros.length > 0) {
      setFeedback({ tipo: 'erro', lista: erros })
      return
    }

    setEnviando(true)
    try {
      await trocarSenha(login.trim(), senhaAtual, novaSenha)
      setFeedback({ tipo: 'sucesso', texto: 'Validação realizada com sucesso. Senha alterada com sucesso.' })
      setConcluido(true)
    } catch (erro) {
      setFeedback({ tipo: 'erro', texto: erro.message })
    } finally {
      setEnviando(false)
    }
  }

  function limpar() {
    setLogin('')
    setSenhaAtual('')
    setNovaSenha('')
    setConfirmacao('')
    setFeedback(null)
    setChaveFoco((chave) => chave + 1)
  }

  return (
    <>
      <CabecalhoSimples />
      <main className="pagina-form">
        <section>
          <h1>Troca de senha de clientes</h1>

          <InstrucoesSenha />

          <form onSubmit={aoEnviar} noValidate>
            <CampoFormulario key={chaveFoco} id="login" rotulo="Login (e-mail)" valor={login} aoMudar={setLogin} autoFocus autoComplete="username" />
            <CampoFormulario id="senha-atual" rotulo="Senha atual" tipo="password" valor={senhaAtual} aoMudar={setSenhaAtual} autoComplete="current-password" />
            <CampoFormulario id="nova-senha" rotulo="Nova senha" tipo="password" valor={novaSenha} aoMudar={setNovaSenha} autoComplete="new-password" />
            <CampoFormulario
              id="confirmacao"
              rotulo="Confirmação da senha"
              tipo="password"
              valor={confirmacao}
              aoMudar={setConfirmacao}
              autoComplete="new-password"
            />

            <div className="acoes">
              <button type="submit" className="botao botao-primario" disabled={enviando || concluido}>
                {enviando ? 'Enviando...' : 'Troca Senha'}
              </button>
              <button type="button" className="botao botao-secundario" onClick={limpar}>
                Limpar
              </button>
              <button type="button" className="botao botao-secundario" onClick={voltar}>
                Voltar
              </button>
            </div>

            <Mensagem feedback={feedback} />
          </form>
        </section>
      </main>
    </>
  )
}
