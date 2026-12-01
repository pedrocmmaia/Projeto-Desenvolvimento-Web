// Conteudo estatico da pagina institucional.
import galeria4 from '../assets/galeria-4.jpg'

const UNSPLASH = 'https://images.unsplash.com/'
const AJUSTES = '?fm=jpg&q=80&auto=format&fit=crop'

export const FOTO_HISTORIA = `${UNSPLASH}photo-1758873269317-51888e824b28${AJUSTES}&w=600`

export const FOTOS_GALERIA = [
  { id: 1, legenda: 'Área colaborativa', alt: 'Área de trabalho colaborativa da Inovatec', url: `${UNSPLASH}photo-1748256467077-c75ef01579aa${AJUSTES}&w=800` },
  { id: 2, legenda: 'Sala de reuniões', alt: 'Sala de reuniões da Inovatec', url: `${UNSPLASH}photo-1541746972996-4e0b0f43e02a${AJUSTES}&w=800` },
  { id: 3, legenda: 'Equipe de desenvolvimento', alt: 'Equipe de desenvolvimento da Inovatec', url: `${UNSPLASH}photo-1515879218367-8466d910aaa4${AJUSTES}&w=800` },
  { id: 4, legenda: 'Espaço de convivência', alt: 'Espaço de trabalho e convivência da Inovatec', url: galeria4 },
]

export const PARAGRAFOS_HISTORIA = [
  'A Inovatec nasceu em 2025, no Recife, a partir da parceria entre estudantes de Sistemas de Informação. Ao longo da graduação, o grupo percebeu que muitas pequenas empresas da cidade precisavam de tecnologia, mas não tinham como pagar por grandes consultorias. A solução foi montar uma empresa enxuta, com atendimento próximo e preços acessíveis.',
  'Com o tempo, a demanda cresceu e a equipe se especializou em três frentes: suporte técnico, infraestrutura em nuvem e desenvolvimento de sistemas sob medida.',
]

export const CITACAO_HISTORIA =
  '"Não vendemos apenas tecnologia, vendemos tranquilidade para o cliente focar no próprio negócio."'

export const PARAGRAFO_FINAL_HISTORIA =
  'Em 2026, ampliamos a equipe e passamos a investir em automação de processos e em segurança da informação, para ajudar nossos clientes a proteger seus dados contra as ameaças digitais atuais.'

export const SERVICOS_DESTAQUE = [
  { id: 1, icone: '\u{1F4BB}', titulo: 'Suporte Técnico', texto: 'Atendimento remoto e presencial para resolver problemas do dia a dia.' },
  { id: 2, icone: '\u2601', titulo: 'Infraestrutura em Nuvem', texto: 'Migração e gerenciamento de ambientes na nuvem com alta disponibilidade.' },
  { id: 3, icone: '\u{1F510}', titulo: 'Segurança da Informação', texto: 'Proteção de dados, firewalls e políticas de acesso para sua empresa.' },
  { id: 4, icone: '\u2699', titulo: 'Desenvolvimento de Software', texto: 'Sistemas sob medida para automatizar processos e escalar seu negócio.' },
  { id: 5, icone: '\u{1F4CA}', titulo: 'Consultoria em TI', texto: 'Planejamento estratégico de tecnologia alinhado aos objetivos da empresa.' },
  { id: 6, icone: '\u{1F4BE}', titulo: 'Backup e Recuperação', texto: 'Rotinas automatizadas de backup e planos de recuperação de desastres.' },
]

export const FUNDADORES = [
  { id: 1, cargo: 'CEO', nome: 'Pedro Maia', cv: 'Estudante de SI na CESAR School.' },
  { id: 2, cargo: 'CTO', nome: 'Gabriel Abreu', cv: 'Estudante de SI na CESAR School.' },
]
