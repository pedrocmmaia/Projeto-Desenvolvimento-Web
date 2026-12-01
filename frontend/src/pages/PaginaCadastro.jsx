import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { cadastrarCliente } from '../api/inovatecApi'
import {
  errosDeConfirmacao,
  errosDeCPF,
  errosDeDataNascimento,
  errosDeEmail,
  errosDeNome,
  errosDeSenha,
  errosDeTelefone,
  formatarCPF,
  formatarTelefone,
} from '../utils/validacoes'
import CabecalhoSimples from '../components/CabecalhoSimples'
import CampoFormulario from '../components/CampoFormulario'
import CampoSelect from '../components/CampoSelect'
import GrupoRadio from '../components/GrupoRadio'
import InstrucoesSenha from '../components/InstrucoesSenha'
import Mensagem from '../components/Mensagem'

const ESTADOS_CIVIS = [
  { valor: 'solteiro', rotulo: 'Solteiro(a)' },
  { valor: 'casado', rotulo: 'Casado(a)' },
  { valor: 'divorciado', rotulo: 'Divorciado(a)' },
  { valor: 'viuvo', rotulo: 'Viúvo(a)' },
]

const ESCOLARIDADES = [
  { valor: '1grau-incompleto', rotulo: '1º grau incompleto' },
  { valor: '1grau-completo', rotulo: '1º grau completo' },
  { valor: '2grau-completo', rotulo: '2º grau completo' },
  { valor: 'superior', rotulo: 'Nível superior' },
  { valor: 'pos', rotulo: 'Pós-graduado' },
]

const ESTADO_CIVIL_PADRAO = 'solteiro'
const ESCOLARIDADE_PADRAO = '2grau-completo'

export default function PaginaCadastro() {
  const { voltar } = useApp()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [nome, setNome] = useState('')
  const [cpf, setCpf] = useState('')
  const [nascimento, setNascimento] = useState('')
  const [telefone, setTelefone] = useState('')
  const [estadoCivil, setEstadoCivil] = useState(ESTADO_CIVIL_PADRAO)
  const [escolaridade, setEscolaridade] = useState(ESCOLARIDADE_PADRAO)
  const [feedback, setFeedback] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [chaveFoco, setChaveFoco] = useState(0)

  async function aoEnviar(evento) {
    evento.preventDefault()

    const erros = [
      ...errosDeEmail(email),
      ...errosDeSenha(senha),
      ...errosDeConfirmacao(senha, confirmacao),
      ...errosDeNome(nome),
      ...errosDeCPF(cpf),
      ...errosDeDataNascimento(nascimento, new Date()),
      ...errosDeTelefone(telefone),
    ]
    if (erros.length > 0) {
      setFeedback({ tipo: 'erro', lista: erros })
      return
    }

    setEnviando(true)
    try {
      await cadastrarCliente({
        login: email.trim(),
        senha,
        nome: nome.trim(),
        cpf,
        dataNascimento: nascimento,
        telefone,
        estadoCivil,
        escolaridade,
      })
      setFeedback({ tipo: 'sucesso', texto: 'Validação realizada com sucesso. Cadastro realizado com sucesso. Agora você já pode fazer login.' })
    } catch (erro) {
      setFeedback({ tipo: 'erro', texto: erro.message })
    } finally {
      setEnviando(false)
    }
  }

  function limpar() {
    setEmail('')
    setSenha('')
    setConfirmacao('')
    setNome('')
    setCpf('')
    setNascimento('')
    setTelefone('')
    setEstadoCivil(ESTADO_CIVIL_PADRAO)
    setEscolaridade(ESCOLARIDADE_PADRAO)
    setFeedback(null)
    setChaveFoco((chave) => chave + 1)
  }

  return (
    <>
      <CabecalhoSimples />
      <main className="pagina-form">
        <section>
          <h1>Cadastro de clientes</h1>

          <InstrucoesSenha />

          <form onSubmit={aoEnviar} noValidate>
            <CampoFormulario key={chaveFoco} id="email" rotulo="E-mail (login)" valor={email} aoMudar={setEmail} autoFocus autoComplete="username" />
            <CampoFormulario id="senha" rotulo="Senha" tipo="password" valor={senha} aoMudar={setSenha} autoComplete="new-password" />
            <CampoFormulario id="confirmacao" rotulo="Confirmação da senha" tipo="password" valor={confirmacao} aoMudar={setConfirmacao} autoComplete="new-password" />
            <CampoFormulario id="nome" rotulo="Nome" valor={nome} aoMudar={setNome} autoComplete="name" />
            <CampoFormulario
              id="cpf"
              rotulo="CPF"
              valor={cpf}
              aoMudar={(valor) => setCpf(formatarCPF(valor))}
              inputMode="numeric"
              maxLength={14}
              placeholder="000.000.000-00"
            />
            <CampoFormulario id="nascimento" rotulo="Data de nascimento" tipo="date" valor={nascimento} aoMudar={setNascimento} />
            <CampoFormulario
              id="telefone"
              rotulo="Celular / Zap (opcional)"
              valor={telefone}
              aoMudar={(valor) => setTelefone(formatarTelefone(valor))}
              inputMode="numeric"
              maxLength={15}
              placeholder="(00) 00000-0000"
            />
            <GrupoRadio rotulo="Estado civil" nome="estado-civil" opcoes={ESTADOS_CIVIS} valor={estadoCivil} aoMudar={setEstadoCivil} />
            <CampoSelect id="escolaridade" rotulo="Escolaridade" opcoes={ESCOLARIDADES} valor={escolaridade} aoMudar={setEscolaridade} />

            <div className="acoes">
              <button type="submit" className="botao botao-primario" disabled={enviando}>
                {enviando ? 'Enviando...' : 'Incluir'}
              </button>
              <button type="button" className="botao botao-secundario" onClick={limpar}>
                Limpar
              </button>
              <button type="button" className="botao botao-secundario" onClick={voltar}>
                Voltar
              </button>
            </div>

            <Mensagem feedback={feedback} />
          </form>
        </section>
      </main>
    </>
  )
}
