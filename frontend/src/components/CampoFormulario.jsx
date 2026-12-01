// Rotulo + campo de entrada controlado pelo estado da pagina.
export default function CampoFormulario({ id, rotulo, valor, aoMudar, tipo = 'text', ...resto }) {
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      <input id={id} type={tipo} value={valor} onChange={(evento) => aoMudar(evento.target.value)} {...resto} />
    </div>
  )
}
