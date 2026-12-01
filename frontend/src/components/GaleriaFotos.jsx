import { FOTOS_GALERIA } from '../utils/dados'

export default function GaleriaFotos() {
  return (
    <section id="galeria">
      <h2>Nossas Instalações</h2>
      <div className="galeria">
        {FOTOS_GALERIA.map((foto) => (
          <figure key={foto.id}>
            <img src={foto.url} alt={foto.alt} />
            <figcaption>{foto.legenda}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
