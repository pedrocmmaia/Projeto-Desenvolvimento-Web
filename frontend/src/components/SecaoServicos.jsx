import { SERVICOS_DESTAQUE } from '../utils/dados'

function CardServico({ icone, titulo, texto }) {
  return (
    <div className="servico-card">
      <div className="servico-icone">{icone}</div>
      <h3>{titulo}</h3>
      <p>{texto}</p>
    </div>
  )
}

export default function SecaoServicos() {
  return (
    <section id="servicos">
      <h2>Nossos Serviços</h2>
      <p className="nota-rodape-secao">Soluções completas para a infraestrutura de TI da sua empresa.</p>
      <div className="servicos-grid">
        {SERVICOS_DESTAQUE.map((servico) => (
          <CardServico key={servico.id} icone={servico.icone} titulo={servico.titulo} texto={servico.texto} />
        ))}
      </div>
    </section>
  )
}
