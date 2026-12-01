import { formatarDataISO, formatarMoeda, paraISO, somarDias } from '../utils/formatacao'

export const STATUS_INICIAL = 'EM ELABORAÇÃO'

// Preco, prazo e data prevista sao calculados a partir do servico escolhido.
export default function FormNovaSolicitacao({ servicos, servicoId, aoEscolher, hoje, aoIncluir }) {
  const servico = servicos.find((s) => String(s.id) === servicoId) ?? null
  const dataPrevista = servico ? paraISO(somarDias(hoje, servico.prazo)) : null

  return (
    <section id="secao-nova">
      <h2>Nova solicitação</h2>

      <div className="campo">
        <label htmlFor="servico">Serviço de TI</label>
        <select id="servico" value={servicoId} onChange={(evento) => aoEscolher(evento.target.value)}>
          <option value="">Selecione um serviço...</option>
          {servicos.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nome}
            </option>
          ))}
        </select>
      </div>

      <div className="campo">
        <span className="rotulo">Preço</span>
        <span id="rotulo-preco" className="rotulo-valor">
          {servico ? formatarMoeda(servico.preco) : '-'}
        </span>
      </div>

      <div className="campo">
        <span className="rotulo">Prazo de atendimento</span>
        <span id="rotulo-prazo" className="rotulo-valor">
          {servico ? `${servico.prazo} ${servico.prazo === 1 ? 'dia' : 'dias'}` : '-'}
        </span>
      </div>

      <div className="campo">
        <span className="rotulo">Data prevista de atendimento</span>
        <span id="rotulo-data-prevista" className="rotulo-valor">
          {dataPrevista ? formatarDataISO(dataPrevista) : '-'}
        </span>
      </div>

      <div className="campo">
        <span className="rotulo">Status</span>
        <span id="rotulo-status" className="rotulo-valor">
          {STATUS_INICIAL}
        </span>
      </div>

      <div className="acoes">
        <button type="button" className="botao botao-secundario" onClick={() => aoIncluir(servico, dataPrevista)}>
          Incluir na lista
        </button>
      </div>
    </section>
  )
}
