import { useCallback, useEffect, useMemo, useState } from 'react'
import { AppContext } from './context/AppContext'
import PaginaInstitucional from './pages/PaginaInstitucional'
import PaginaLogin from './pages/PaginaLogin'
import PaginaTrocaSenha from './pages/PaginaTrocaSenha'
import PaginaCadastro from './pages/PaginaCadastro'
import PaginaCarrinho from './pages/PaginaCarrinho'
import PaginaCadastroServico from './pages/PaginaCadastroServico'

const PAGINAS = {
  institucional: PaginaInstitucional,
  login: PaginaLogin,
  trocaSenha: PaginaTrocaSenha,
  cadastro: PaginaCadastro,
  carrinho: PaginaCarrinho,
  cadastroServico: PaginaCadastroServico,
}

const TITULOS = {
  institucional: 'Inovatec - Página Inicial',
  login: 'Inovatec - Login de clientes',
  trocaSenha: 'Inovatec - Troca de senha de clientes',
  cadastro: 'Inovatec - Cadastro de clientes',
  carrinho: 'Inovatec - Solicitação de serviços de TI',
  cadastroServico: 'Inovatec - Cadastro de serviços de TI',
}

// Todo o estado da aplicacao fica em Hooks: o usuario logado e a pilha de
// paginas visitadas (usada pelo "voltar para a pagina anterior").
export default function App() {
  const [historico, setHistorico] = useState(['institucional'])
  const [usuario, setUsuario] = useState(null) // { login, nome } ou null

  const irPara = useCallback((pagina) => setHistorico((atual) => [...atual, pagina]), [])
  const voltar = useCallback(
    () => setHistorico((atual) => (atual.length > 1 ? atual.slice(0, -1) : ['institucional'])),
    [],
  )
  const irParaInicio = useCallback(() => setHistorico(['institucional']), [])
  const sair = useCallback(() => {
    setUsuario(null)
    setHistorico(['institucional'])
  }, [])

  const contexto = useMemo(
    () => ({ usuario, entrar: setUsuario, sair, irPara, voltar, irParaInicio }),
    [usuario, sair, irPara, voltar, irParaInicio],
  )

  const paginaAtual = historico[historico.length - 1]
  const Pagina = PAGINAS[paginaAtual]

  useEffect(() => {
    document.title = TITULOS[paginaAtual]
  }, [paginaAtual])

  return (
    <AppContext.Provider value={contexto}>
      <Pagina />
    </AppContext.Provider>
  )
}
