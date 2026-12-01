import Cabecalho from '../components/Cabecalho'
import SecaoHistoria from '../components/SecaoHistoria'
import SecaoVideo from '../components/SecaoVideo'
import GaleriaFotos from '../components/GaleriaFotos'
import SecaoServicos from '../components/SecaoServicos'
import TabelaFundadores from '../components/TabelaFundadores'
import Rodape from '../components/Rodape'

export default function PaginaInstitucional() {
  return (
    <>
      <Cabecalho />
      <main>
        <SecaoHistoria />
        <SecaoVideo />
        <GaleriaFotos />
        <SecaoServicos />
        <TabelaFundadores />
      </main>
      <Rodape />
    </>
  )
}
