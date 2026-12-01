import { useApp } from '../context/AppContext'
import logo from '../assets/logo-inovatec.svg'

// Topo das paginas de formulario: so o logo, que leva a pagina inicial.
export default function CabecalhoSimples() {
  const { irParaInicio } = useApp()

  function aoClicar(evento) {
    evento.preventDefault()
    irParaInicio()
  }

  return (
    <header className="topo topo-simples">
      <a className="marca" href="#institucional" onClick={aoClicar}>
        <img className="logo" src={logo} alt="Logo Inovatec" />
      </a>
    </header>
  )
}
