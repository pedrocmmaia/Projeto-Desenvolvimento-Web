export default function GrupoRadio({ rotulo, nome, opcoes, valor, aoMudar }) {
  return (
    <div className="campo">
      <span className="rotulo">{rotulo}</span>
      <div className="grupo-radio">
        {opcoes.map((opcao) => (
          <label key={opcao.valor}>
            <input
              type="radio"
              name={nome}
              value={opcao.valor}
              checked={valor === opcao.valor}
              onChange={() => aoMudar(opcao.valor)}
            />{' '}
            {opcao.rotulo}
          </label>
        ))}
      </div>
    </div>
  )
}
