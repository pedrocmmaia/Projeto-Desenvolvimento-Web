// Nome e login (e-mail) do usuario logado.
export default function SecaoUsuario({ usuario }) {
  return (
    <section id="secao-usuario">
      <h1>Solicitação de serviços de TI</h1>
      <div className="campo">
        <span className="rotulo">Nome</span>
        <span id="usuario-nome" className="rotulo-valor">
          {usuario.nome}
        </span>
      </div>
      <div className="campo">
        <span className="rotulo">Login (e-mail)</span>
        <span id="usuario-login" className="rotulo-valor">
          {usuario.login}
        </span>
      </div>
    </section>
  )
}
