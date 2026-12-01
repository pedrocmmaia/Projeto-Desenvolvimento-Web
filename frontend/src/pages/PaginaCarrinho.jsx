import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import { atualizarSolicitacoes, consultarServicos, lerSolicitacoes } from '../api/inovatecApi'
import { paraISO } from '../utils/formatacao'
import CabecalhoSimples from '../components/CabecalhoSimples'
import FormNovaSolicitacao, { STATUS_INICIAL } from '../components/FormNovaSolicitacao'
import LinkPagina from '../components/LinkPagina'
import Mensagem from '../components/Mensagem'
import SecaoUsuario from '../components/SecaoUsuario'
import TabelaSolicitacoes from '../components/TabelaSolicitacoes'

export default function PaginaCarrinho() {
  const { usuario, voltar } = useApp()
  const [servicos, setServicos] = useState([])
  const [solicitacoes, setSolicitacoes] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [servicoId, setServicoId] = useState('')
  const [alterado, setAlterado] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const hoje = useMemo(() => new Date(), [])

  // Carrega os servicos de TI e as solicitacoes do usuario logado (endpoints de consulta).
  useEffect(() => {
    if (usuario === null) {
      return undefined
    }
    let ignorar = false

    Promise.all([consultarServicos(), lerSolicitacoes(usuario.login)])
      .then(([listaServicos, listaSolicitacoes]) => {
        if (!ignorar) {
          setServicos(listaServicos)
          setSolicitacoes(listaSolicitacoes)
        }
      })
      .catch((erro) => {
        if (!ignorar) {
          setFeedback({ tipo: 'erro', texto: erro.message })
        }
      })
      .finally(() => {
        if (!ignorar) {
          setCarregando(false)
        }
      })

    return () => {
      ignorar = true
    }
  }, [usuario])

  // Ordem crescente de data do pedido (desempate pelo numero da solicitacao).
  const solicitacoesOrdenadas = useMemo(
    () =>
      [...solicitacoes].sort((a, b) =>
        a.dataPedido === b.dataPedido ? a.numero - b.numero : a.dataPedido < b.dataPedido ? -1 : 1,
      ),
    [solicitacoes],
  )

  function incluirNaLista(servico, dataPrevista) {
    if (servico === null) {
      setFeedback({ tipo: 'erro', texto: 'Selecione um serviço de TI para incluir a solicitação.' })
      return
    }
    const proximoNumero = solicitacoes.reduce((maior, s) => Math.max(maior, s.numero), 0) + 1
    setSolicitacoes((atual) => [
      ...atual,
      {
        numero: proximoNumero,
        dataPedido: paraISO(hoje),
        servicoId: servico.id,
        servico: servico.nome,
        status: STATUS_INICIAL,
        preco: servico.preco,
        dataPrevista,
      },
    ])
    setServicoId('')
    setAlterado(true)
    setFeedback(null)
  }

  function excluirDaLista(numero) {
    setSolicitacoes((atual) => atual.filter((s) => s.numero !== numero))
    setAlterado(true)
    setFeedback(null)
  }

  // Atualiza no backend: apaga as solicitacoes atuais do usuario e grava esta lista.
  async function salvar() {
    setSalvando(true)
    try {
      await atualizarSolicitacoes(
        usuario.login,
        solicitacoes.map((s) => ({
          numero: s.numero,
          dataPedido: s.dataPedido,
          servicoId: s.servicoId,
          status: s.status,
          preco: s.preco,
          dataPrevista: s.dataPrevista,
        })),
      )
      setAlterado(false)
      setFeedback({ tipo: 'sucesso', texto: 'Solicitações atualizadas com sucesso.' })
    } catch (erro) {
      setFeedback({ tipo: 'erro', texto: erro.message })
    } finally {
      setSalvando(false)
    }
  }

  if (usuario === null) {
    return (
      <>
        <CabecalhoSimples />
        <main className="pagina-form">
          <section>
            <h1>Solicitação de serviços de TI</h1>
            <div className="mensagem erro">Você precisa estar logado para solicitar serviços.</div>
            <div className="links-auxiliares">
              <LinkPagina destino="login">Ir para o login</LinkPagina>
            </div>
          </section>
        </main>
      </>
    )
  }

  return (
    <>
      <CabecalhoSimples />
      <main className="pagina-ampla">
        <SecaoUsuario usuario={usuario} />

        <section id="secao-solicitacoes">
          <h2>Minhas solicitações</h2>
          {carregando ? (
            <p>Carregando...</p>
          ) : (
            <TabelaSolicitacoes solicitacoes={solicitacoesOrdenadas} aoExcluir={excluirDaLista} />
          )}
        </section>

        <FormNovaSolicitacao
          servicos={servicos}
          servicoId={servicoId}
          aoEscolher={setServicoId}
          hoje={hoje}
          aoIncluir={incluirNaLista}
        />

        <section id="secao-salvar">
          <div className="acoes">
            <button type="button" className="botao botao-primario" onClick={salvar} disabled={salvando || carregando}>
              {salvando ? 'Salvando...' : 'Atualizar solicitações'}
            </button>
            <button type="button" className="botao botao-secundario" onClick={voltar}>
              Voltar
            </button>
          </div>
          {alterado && <p className="nota-rodape-secao">Há alterações ainda não salvas no servidor.</p>}
          <Mensagem feedback={feedback} />
        </section>
      </main>
    </>
  )
}
