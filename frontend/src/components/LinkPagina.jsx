import { useApp } from '../context/AppContext'

// Link que troca de pagina (estado do React), sem recarregar o navegador.
export default function LinkPagina({ destino, children }) {
  const { irPara } = useApp()

  function aoClicar(evento) {
    evento.preventDefault()
    irPara(destino)
  }

  return (
    <a href={`#${destino}`} onClick={aoClicar}>
      {children}
    </a>
  )
}
