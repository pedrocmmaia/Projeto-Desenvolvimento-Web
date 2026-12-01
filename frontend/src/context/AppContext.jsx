import { createContext, useContext } from 'react'

// Compartilha com todas as paginas: usuario logado e funcoes de navegacao.
export const AppContext = createContext(null)

export function useApp() {
  return useContext(AppContext)
}
