# Backend Spring

Implementação Spring Boot da API Inovatec. Requer Java 17 ou superior e usa o mesmo PostgreSQL do backend Node.js, sem criar tabelas ou inserir dados automaticamente.

Na pasta `backend-spring`, inicie com:

```sh
./mvnw spring-boot:run
```

A API fica em `http://localhost:8081/api` por padrão. Para outra porta, defina `PORT`; as credenciais e URL do banco podem ser configuradas com `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME` e `SPRING_DATASOURCE_PASSWORD`.

Para alternar o frontend, defina `VITE_API_URL` em `frontend/.env` como `http://localhost:8081/api` (Spring) ou `http://localhost:8080/api` (Node.js) e reinicie o Vite.
