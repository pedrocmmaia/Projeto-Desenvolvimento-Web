import cartao from '../assets/pagamento-cartao.svg'
import pix from '../assets/pagamento-pix.svg'
import boleto from '../assets/pagamento-boleto.svg'
import transferencia from '../assets/pagamento-transferencia.svg'

const FORMAS = [
  { id: 1, imagem: cartao, alt: 'Cartão de crédito', legenda: 'Cartão' },
  { id: 2, imagem: pix, alt: 'Pix', legenda: 'Pix' },
  { id: 3, imagem: boleto, alt: 'Boleto bancário', legenda: 'Boleto' },
  { id: 4, imagem: transferencia, alt: 'Transferência bancária', legenda: 'Transferência' },
]

export default function FormasPagamento() {
  return (
    <div className="formas-pagamento">
      {FORMAS.map((forma) => (
        <figure className="figura-pagamento" key={forma.id}>
          <img src={forma.imagem} alt={forma.alt} />
          <figcaption>{forma.legenda}</figcaption>
        </figure>
      ))}
    </div>
  )
}
