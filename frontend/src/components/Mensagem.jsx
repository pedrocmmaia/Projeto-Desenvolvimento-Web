// Mostra uma mensagem de erro/sucesso: um texto simples ou uma lista de erros.
export default function Mensagem({ feedback }) {
  if (!feedback) {
    return null
  }

  return (
    <div className={`mensagem ${feedback.tipo}`} role="alert">
      {feedback.lista && feedback.lista.length > 0 ? (
        <>
          <strong>{feedback.lista.length === 1 ? 'Corrija o campo abaixo:' : 'Corrija os campos abaixo:'}</strong>
          <ul>
            {feedback.lista.map((erro) => (
              <li key={erro}>{erro}</li>
            ))}
          </ul>
        </>
      ) : (
        feedback.texto
      )}
    </div>
  )
}
