import { CITACAO_HISTORIA, FOTO_HISTORIA, PARAGRAFO_FINAL_HISTORIA, PARAGRAFOS_HISTORIA } from '../utils/dados'

export default function SecaoHistoria() {
  return (
    <section id="historia">
      <h2>Nossa História</h2>
      <div className="rolagem-longa historia-texto">
        <img className="imagem-flutuante" src={FOTO_HISTORIA} alt="Equipe da Inovatec trabalhando" />
        <p>
          A <strong>Inovatec</strong> {PARAGRAFOS_HISTORIA[0].replace('A Inovatec ', '')}
        </p>
        <p>{PARAGRAFOS_HISTORIA[1]}</p>
        <blockquote>{CITACAO_HISTORIA}</blockquote>
        <p>{PARAGRAFO_FINAL_HISTORIA}</p>
      </div>
    </section>
  )
}
