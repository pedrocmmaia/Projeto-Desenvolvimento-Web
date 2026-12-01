import { TEXTO_INSTRUCOES_SENHA } from '../utils/validacoes'

// Campo de saida com a regra de composicao da senha.
export default function InstrucoesSenha() {
  return <output className="instrucoes-senha">{TEXTO_INSTRUCOES_SENHA}</output>
}
