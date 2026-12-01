import { useApp } from '../context/AppContext'
import LinkPagina from './LinkPagina'
import logo from '../assets/logo-inovatec.svg'

// Topo da pagina institucional: logo, frase de apresentacao e os links.
// Os links de solicitacao de servicos so aparecem depois do login.
export default function Cabecalho() {
  const { usuario, sair } = useApp()

  function aoSair(evento) {
    evento.preventDefault()
    sair()
  }

  return (
    <header className="topo">
      <div className="marca">
        <img className="logo" src={logo} alt="Logo Inovatec" />
        <p className="frase-apresentacao">Tecnologia sob medida para o crescimento do seu negócio.</p>
      </div>
      <nav className="nav-principal">
        <ul>
          {!usuario && (
            <li>
              <LinkPagina destino="login">Login de Clientes</LinkPagina>
            </li>
          )}
          {!usuario && (
            <li>
              <LinkPagina destino="cadastro">Cadastrar Cliente</LinkPagina>
            </li>
          )}
          {usuario && (
            <li>
              <LinkPagina destino="carrinho">Solicitar Serviços</LinkPagina>
            </li>
          )}
          {usuario && (
            <li>
              <LinkPagina destino="cadastroServico">Cadastrar Serviço de TI</LinkPagina>
            </li>
          )}
          {usuario && (
            <li>
              <a href="#sair" onClick={aoSair}>
                Sair ({usuario.nome})
              </a>
            </li>
          )}
        </ul>
      </nav>
    </header>
  )
}
