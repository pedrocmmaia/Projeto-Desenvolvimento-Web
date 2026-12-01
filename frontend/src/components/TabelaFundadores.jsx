import { FUNDADORES } from '../utils/dados'

export default function TabelaFundadores() {
  return (
    <section id="fundadores">
      <h2>Nossos Fundadores</h2>
      <table id="tabela-fundadores">
        <thead>
          <tr>
            <th>Cargo</th>
            <th>Nome</th>
            <th>Breve CV</th>
          </tr>
        </thead>
        <tbody>
          {FUNDADORES.map((fundador) => (
            <tr key={fundador.id}>
              <td className="fundadores-cargo">{fundador.cargo}</td>
              <td>{fundador.nome}</td>
              <td>{fundador.cv}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
