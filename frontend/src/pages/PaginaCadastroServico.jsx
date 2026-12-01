import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { cadastrarServico } from '../api/inovatecApi'
import CabecalhoSimples from '../components/CabecalhoSimples'
import CampoFormulario from '../components/CampoFormulario'
import Mensagem from '../components/Mensagem'

// Todos os dados de um servico de TI sao obrigatorios (validacao feita aqui, no React).
function validarServico(nome, preco, prazo) {
  const erros = []

  if (nome.trim() === '') {
    erros.push('O nome do serviço deve ser preenchido.')
  }

  if (String(preco).trim() === '') {
    erros.push('O preço deve ser preenchido.')
  } else if (Number.isNaN(Number(preco)) || Number(preco) < 0) {
    erros.push('O preço deve ser um número maior ou igual a zero.')
  }

  if (String(prazo).trim() === '') {
    erros.push('O prazo de atendimento deve ser preenchido.')
  } else if (!Number.isInteger(Number(prazo)) || Number(prazo) < 0) {
    erros.push('O prazo deve ser um número inteiro de dias, maior ou igual a zero.')
  }

  return erros
}

export default function PaginaCadastroServico() {
  const { voltar } = useApp()
  const [nome, setNome] = useState('')
  const [preco, setPreco] = useState('')
  const [prazo, setPrazo] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [chaveFoco, setChaveFoco] = useState(0)

  function limpar() {
    setNome('')
    setPreco('')
    setPrazo('')
    setFeedback(null)
    setChaveFoco((chave) => chave + 1)
  }

  async function aoEnviar(evento) {
    evento.preventDefault()

    const erros = validarServico(nome, preco, prazo)
    if (erros.length > 0) {
      setFeedback({ tipo: 'erro', lista: erros })
      return
    }

    setEnviando(true)
    try {
      await cadastrarServico({ nome: nome.trim(), preco: Number(preco), prazo: Number(prazo) })
      limpar()
      setFeedback({ tipo: 'sucesso', texto: 'Serviço de TI cadastrado com sucesso.' })
    } catch (erro) {
      setFeedback({ tipo: 'erro', texto: erro.message })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <CabecalhoSimples />
      <main className="pagina-form">
        <section>
          <h1>Cadastro de serviços de TI</h1>

          <form onSubmit={aoEnviar} noValidate>
            <CampoFormulario key={chaveFoco} id="nome-servico" rotulo="Nome do serviço" valor={nome} aoMudar={setNome} autoFocus />
            <CampoFormulario id="preco" rotulo="Preço (R$)" tipo="number" min="0" step="0.01" valor={preco} aoMudar={setPreco} />
            <CampoFormulario id="prazo" rotulo="Prazo de atendimento (dias)" tipo="number" min="0" step="1" valor={prazo} aoMudar={setPrazo} />

            <div className="acoes">
              <button type="submit" className="botao botao-primario" disabled={enviando}>
                {enviando ? 'Enviando...' : 'Cadastrar'}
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
