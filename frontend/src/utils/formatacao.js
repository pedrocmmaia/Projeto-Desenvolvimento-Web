export function formatarMoeda(valor) {
  const numero = Number(valor)
  if (valor === '' || valor === null || valor === undefined || Number.isNaN(numero)) return '-'
  return numero.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

// "2026-11-03" -> "03/11/2026"
export function formatarDataISO(iso) {
  if (!iso) return '-'
  const [ano, mes, dia] = iso.slice(0, 10).split('-')
  return `${dia}/${mes}/${ano}`
}

// Date -> "2026-11-03" (data local)
export function paraISO(data) {
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${data.getFullYear()}-${mes}-${dia}`
}

export function somarDias(data, dias) {
  const nova = new Date(data.getFullYear(), data.getMonth(), data.getDate())
  nova.setDate(nova.getDate() + dias)
  return nova
}
