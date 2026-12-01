import { formatarDataISO, formatarMoeda } from '../utils/formatacao'

// Solicitacoes do usuario (ja ordenadas por data do pedido). Cada linha tem
// um botao que exclui a propria linha.
export default function TabelaSolicitacoes({ solicitacoes, aoExcluir }) {
  return (
    <div className="tabela-rolagem">
      <table id="tabela-solicitacoes">
        <thead>
          <tr>
            <th>Data do pedido</th>
            <th>Nº da solicitação</th>
            <th>Serviço de TI</th>
            <th>Status</th>
            <th>Preço</th>
            <th>Data prevista</th>
            <th>Ação</th>
          </tr>
        </thead>
        <tbody>
          {solicitacoes.length === 0 && (
            <tr>
              <td colSpan="7">Você ainda não possui solicitações.</td>
            </tr>
          )}
          {solicitacoes.map((s) => (
            <tr key={s.numero}>
              <td>{formatarDataISO(s.dataPedido)}</td>
              <td>{s.numero}</td>
              <td>{s.servico}</td>
              <td>{s.status}</td>
              <td>{formatarMoeda(s.preco)}</td>
              <td>{formatarDataISO(s.dataPrevista)}</td>
              <td>
                <button type="button" className="botao botao-excluir" onClick={() => aoExcluir(s.numero)}>
                  Excluir
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
