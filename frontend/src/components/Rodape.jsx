import FormasPagamento from './FormasPagamento'

// A tabela organiza os tres blocos do rodape lado a lado (layout por tabela, como no AV1).
export default function Rodape() {
  return (
    <footer>
      <table className="tabela-layout-rodape">
        <tbody>
          <tr>
            <td>
              <h2>Contato</h2>
              <ul className="lista-contato">
                <li>
                  <a href="tel:+558121234567">&#9742; (81) 2123-4567</a>
                </li>
                <li>
                  <a href="https://wa.me/5581991234567" target="_blank" rel="noreferrer">
                    &#128241; WhatsApp: (81) 99123-4567
                  </a>
                </li>
                <li>
                  <a href="mailto:contato@inovatec.com.br">&#9993; contato@inovatec.com.br</a>
                </li>
              </ul>
            </td>
            <td>
              <h2>Endereço</h2>
              <p style={{ marginTop: '10px' }}>
                Cais do Apolo, 77
                <br />
                Bairro do Recife - PE
                <br />
                CEP 50030-220
              </p>
            </td>
            <td>
              <h2>Formas de Pagamento</h2>
              <FormasPagamento />
            </td>
          </tr>
        </tbody>
      </table>
    </footer>
  )
}
