package br.com.inovatec;

import com.fasterxml.jackson.databind.JsonNode;
import org.bouncycastle.crypto.generators.SCrypt;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api")
public class ApiController {
    private static final SecureRandom RANDOM = new SecureRandom();
    private final JdbcTemplate jdbc;

    public ApiController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @PostMapping("/autenticacao")
    public ResponseEntity<Map<String, Object>> autenticar(@RequestBody(required = false) JsonNode body) {
        try {
            JsonNode loginNode = field(body, "login");
            JsonNode senhaNode = field(body, "senha");
            if (loginNode == null || senhaNode == null || !loginNode.isTextual() || !senhaNode.isTextual()) {
                return ResponseEntity.ok(Map.of("autenticado", false));
            }
            Map<String, Object> cliente = clientePorLogin(loginNode.textValue().trim());
            if (cliente != null && senhaConfere(senhaNode.textValue(), (String) cliente.get("senha"))) {
                return ResponseEntity.ok(Map.of("autenticado", true, "nome", cliente.get("nome")));
            }
            return ResponseEntity.ok(Map.of("autenticado", false));
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("autenticado", false, "status", "erro", "mensagem", "Erro interno do servidor."));
        }
    }

    @PostMapping("/clientes/troca-senha")
    public Map<String, Object> trocarSenha(@RequestBody(required = false) JsonNode body) {
        String login = textOrNull(field(body, "login"));
        String senhaAtual = textOrNull(field(body, "senhaAtual"));
        Map<String, Object> cliente = login == null || senhaAtual == null ? null : autenticarCliente(login, senhaAtual);
        if (cliente == null) throw new ApiError("Login ou senha atual inválidos.", 401);
        JsonNode novaNode = field(body, "novaSenha");
        if (novaNode == null || !novaNode.isTextual() || novaNode.textValue().isEmpty()) {
            throw new ApiError("Informe a nova senha.");
        }
        String novaSenha = novaNode.textValue();
        if (novaSenha.equals(senhaAtual)) throw new ApiError("A nova senha deve ser diferente da senha atual.");
        jdbc.update("UPDATE cliente SET senha = ? WHERE id = ?", gerarHash(novaSenha), cliente.get("id"));
        return sucessoVazio();
    }

    @PostMapping("/clientes")
    public Map<String, Object> cadastrarCliente(@RequestBody(required = false) JsonNode body) {
        String login = textualTrim(field(body, "login"));
        if (clientePorLogin(login) != null) {
            throw new ApiError("Já existe um cadastro com este e-mail. Use outro e-mail ou acesse o login.", 409);
        }
        jdbc.update("""
                INSERT INTO cliente (login, senha, nome, cpf, data_nascimento, telefone, estado_civil, escolaridade)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """, login, gerarHash(stringValue(field(body, "senha"))), value(field(body, "nome")),
                value(field(body, "cpf")), dateValue(field(body, "dataNascimento")), nullableFalsy(field(body, "telefone")),
                value(field(body, "estadoCivil")), value(field(body, "escolaridade")));
        return sucessoVazio();
    }

    @PostMapping("/servicos")
    public Map<String, Object> cadastrarServico(@RequestBody(required = false) JsonNode body) {
        String nome = textualTrim(field(body, "nome"));
        if (nome.isEmpty()) throw new ApiError("Informe o nome do serviço.");
        JsonNode precoNode = field(body, "preco");
        Double preco = jsNumber(precoNode);
        if (precoNode == null || precoNode.isNull() || (precoNode.isTextual() && precoNode.textValue().isEmpty())
                || preco == null || Double.isNaN(preco) || preco < 0) {
            throw new ApiError("Informe um preço válido (número maior ou igual a zero).");
        }
        JsonNode prazoNode = field(body, "prazo");
        Double prazo = jsNumber(prazoNode);
        if (prazoNode == null || prazoNode.isNull() || (prazoNode.isTextual() && prazoNode.textValue().isEmpty())
                || prazo == null || !Double.isFinite(prazo) || prazo % 1 != 0 || prazo < 0) {
            throw new ApiError("Informe um prazo válido (número inteiro de dias).");
        }
        jdbc.update("INSERT INTO servico_ti (nome, preco, prazo_dias) VALUES (?, ?, ?)", nome, preco, prazo.intValue());
        return sucessoVazio();
    }

    @GetMapping("/servicos")
    public Map<String, Object> consultarServicos() {
        List<Map<String, Object>> servicos = jdbc.query(
                "SELECT id, nome, preco, prazo_dias FROM servico_ti ORDER BY id",
                (rs, row) -> Map.of("id", rs.getInt("id"), "nome", rs.getString("nome"),
                        "preco", rs.getBigDecimal("preco"), "prazo", rs.getInt("prazo_dias")));
        return Map.of("status", "sucesso", "servicos", servicos);
    }

    @GetMapping("/solicitacoes")
    public Map<String, Object> consultarSolicitacoes(@RequestParam(required = false) String login) {
        Map<String, Object> cliente = clientePorLogin(login == null ? "" : login.trim());
        if (cliente == null) throw new ApiError("Cliente não encontrado.", 404);
        List<Map<String, Object>> solicitacoes = jdbc.query("""
                SELECT s.numero, s.data_pedido, s.status, s.preco_cobrado, s.data_prevista, s.servico_id, t.nome AS servico
                  FROM solicitacao_servico s JOIN servico_ti t ON t.id = s.servico_id
                 WHERE s.cliente_id = ? ORDER BY s.data_pedido, s.numero
                """, (rs, row) -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("numero", rs.getInt("numero"));
            item.put("dataPedido", rs.getObject("data_pedido", LocalDate.class));
            item.put("servicoId", rs.getInt("servico_id"));
            item.put("servico", rs.getString("servico"));
            item.put("status", rs.getString("status"));
            item.put("preco", rs.getBigDecimal("preco_cobrado"));
            item.put("dataPrevista", rs.getObject("data_prevista", LocalDate.class));
            return item;
        }, cliente.get("id"));
        return Map.of("status", "sucesso", "solicitacoes", solicitacoes);
    }

    @PutMapping("/solicitacoes")
    @Transactional
    public Map<String, Object> atualizarSolicitacoes(@RequestBody(required = false) JsonNode body) {
        JsonNode lista = field(body, "solicitacoes");
        if (lista == null || !lista.isArray()) throw new ApiError("A lista de solicitações é obrigatória.");
        String login = stringValue(field(body, "login"));
        try {
            Map<String, Object> cliente = clientePorLogin(login.trim());
            if (cliente == null) throw new ApiError("Cliente não encontrado.", 404);
            jdbc.update("DELETE FROM solicitacao_servico WHERE cliente_id = ?", cliente.get("id"));
            for (JsonNode s : lista) {
                jdbc.update("""
                        INSERT INTO solicitacao_servico (numero, data_pedido, status, preco_cobrado, data_prevista, servico_id, cliente_id)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                        """, value(field(s, "numero")), dateValue(field(s, "dataPedido")), value(field(s, "status")),
                        value(field(s, "preco")), dateValue(field(s, "dataPrevista")), value(field(s, "servicoId")), cliente.get("id"));
            }
        } catch (DataAccessException ex) {
            if (sqlState(ex, "23503")) {
                throw new ApiError("Uma das solicitações referencia um serviço de TI inexistente.");
            }
            throw ex;
        }
        return sucessoVazio();
    }

    @ExceptionHandler(ApiError.class)
    public ResponseEntity<Map<String, Object>> erroNegocio(ApiError ex) {
        return ResponseEntity.status(ex.status).body(Map.of("status", "erro", "mensagem", ex.getMessage()));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> erroInterno(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("status", "erro", "mensagem", "Erro interno do servidor."));
    }

    private Map<String, Object> autenticarCliente(String login, String senha) {
        Map<String, Object> cliente = clientePorLogin(login.trim());
        return cliente != null && senhaConfere(senha, (String) cliente.get("senha")) ? cliente : null;
    }

    private Map<String, Object> clientePorLogin(String login) {
        List<Map<String, Object>> rows = jdbc.query("SELECT * FROM cliente WHERE login = ?", (rs, row) -> {
            Map<String, Object> cliente = new HashMap<>();
            cliente.put("id", rs.getLong("id"));
            cliente.put("login", rs.getString("login"));
            cliente.put("senha", rs.getString("senha"));
            cliente.put("nome", rs.getString("nome"));
            return cliente;
        }, login);
        return rows.isEmpty() ? null : rows.get(0);
    }

    private static String gerarHash(String senha) {
        byte[] saltBytes = new byte[16];
        RANDOM.nextBytes(saltBytes);
        String salt = HexFormat.of().formatHex(saltBytes);
        byte[] hash = SCrypt.generate(senha.getBytes(StandardCharsets.UTF_8),
                salt.getBytes(StandardCharsets.UTF_8), 16384, 8, 1, 64);
        return salt + ":" + HexFormat.of().formatHex(hash);
    }

    private static boolean senhaConfere(String senha, String armazenada) {
        if (armazenada == null) return false;
        String[] partes = armazenada.split(":", -1);
        if (partes.length != 2 || !partes[0].matches("[0-9a-fA-F]{32}")
                || !partes[1].matches("[0-9a-fA-F]{128}")) return false;
        byte[] esperado = HexFormat.of().parseHex(partes[1]);
        byte[] calculado = SCrypt.generate(senha.getBytes(StandardCharsets.UTF_8),
                partes[0].getBytes(StandardCharsets.UTF_8), 16384, 8, 1, 64);
        return MessageDigest.isEqual(calculado, esperado);
    }

    private static boolean sqlState(Throwable error, String state) {
        for (Throwable cause = error; cause != null; cause = cause.getCause()) {
            if (cause instanceof SQLException sql && state.equals(sql.getSQLState())) return true;
        }
        return false;
    }

    private static JsonNode field(JsonNode node, String name) { return node == null ? null : node.get(name); }
    private static Object value(JsonNode node) { return node == null || node.isNull() ? null : node.isTextual() ? node.textValue() : node.isNumber() ? node.numberValue() : node.isBoolean() ? node.booleanValue() : node.toString(); }
    private static Object nullableFalsy(JsonNode node) { return node == null || node.isNull() || node.isBoolean() && !node.booleanValue() || node.isTextual() && node.textValue().isEmpty() || node.isNumber() && node.doubleValue() == 0 ? null : value(node); }
    private static Object dateValue(JsonNode node) { return node != null && node.isTextual() ? LocalDate.parse(node.textValue()) : value(node); }
    private static String textOrNull(JsonNode node) { return node != null && node.isTextual() ? node.textValue() : null; }
    private static String textualTrim(JsonNode node) { return node != null && node.isTextual() ? node.textValue().trim() : ""; }
    private static String stringValue(JsonNode node) { return node == null || node.isNull() ? "" : node.isTextual() ? node.textValue() : node.isContainerNode() ? node.toString() : node.asText(); }
    private static Double jsNumber(JsonNode node) {
        if (node == null || node.isNull()) return node == null ? null : 0.0;
        if (node.isNumber()) return node.doubleValue();
        if (node.isBoolean()) return node.booleanValue() ? 1.0 : 0.0;
        try { return node.isTextual() && node.textValue().trim().isEmpty() ? 0.0 : Double.parseDouble(stringValue(node).trim()); }
        catch (NumberFormatException ex) { return Double.NaN; }
    }
    private static Map<String, Object> sucessoVazio() { return Map.of("status", "sucesso"); }

    @SuppressWarnings("serial")
    static class ApiError extends RuntimeException {
        final int status;
        ApiError(String message) { this(message, 400); }
        ApiError(String message, int status) { super(message); this.status = status; }
    }
}
