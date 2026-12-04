# UML — Serviço de Contas (Accounts)

```mermaid
classDiagram
    direction TB

    class AccountController {
        +create(dto: CreateAccountDto) AccountResponseDto
    }

    class AuthController {
        +login(dto: LoginDto) AuthResponseDto
    }

    class CreateAccountService {
        +execute(input: CreateAccountInput) Account
    }

    class LoginService {
        +execute(credentials: LoginCredentials) LoginResult
    }

    class Account {
        +id: string
        +name: string
        +email: string
        +passwordHash: string
        +cpf: string
        +type: AccountType
        +attributes: AccountAttributes
        +createdAt: Date
        +oab() string|null
    }

    class UserType {
        <<enumeration>>
        COMMON = 0
        LAWYER = 1
    }

    class AccountTypeDefinition {
        +name: AccountTypeName
        +code: AccountType
        +acceptedAttributes: string[]
        +validate(attributes) void
    }

    class AccountAttributes {
        <<type>>
        Readonly~Record~string, string|null~~
    }

    class CreateAccountDto {
        +name: string
        +email: string
        +password: string
        +cpf: string
        +oab?: string|null
        +type: AccountTypeName
    }

    class LoginDto {
        +email: string
        +password: string
    }

    class AccountResponseDto {
        +id: string
        +name: string
        +email: string
        +cpf: string
        +oab: string|null
        +type: AccountType
        +createAt: Date
    }

    class AuthResponseDto {
        +accessToken: string
        +tokenType: string
        +expiresIn: number
        +accountResponseDto: AccountResponseDto
    }

    class AccountRepository {
        <<abstract>>
        +findByEmail(email: string) Account
        +findByCpf(cpf: string) Account
        +findById(id: string) Account
        +create(account: Account) Account
        +updatePassword(id: string, passwordHash: string) void
    }

    class PasswordHasher {
        <<abstract>>
        +hash(password: string) string
        +compare(password: string, hash: string) boolean
    }

    class TokenGenerator {
        <<abstract>>
        +generate(data: TokenGenerationData) GeneratedToken
    }

    class PasswordResetTokenRepository {
        <<abstract>>
        +save(token: PasswordResetToken) void
        +findByTokenHash(tokenHash: string) PasswordResetToken
        +deleteByUserId(userId: string) void
    }

    class PasswordResetTokenGenerator {
        <<abstract>>
        +generate() GeneratedPasswordResetToken
        +hash(token: string) string
    }

    class PasswordResetNotifier {
        <<abstract>>
        +send(message: PasswordResetMessage) void
    }

    class JsonAccountRepository {
        +findByEmail(email: string) Account
        +findByCpf(cpf: string) Account
        +findById(id: string) Account
        +create(account: Account) Account
        +updatePassword(id: string, passwordHash: string) void
    }

    class PlaceholderPasswordHasher {
        +hash(password: string) string
        +compare(password: string, hash: string) boolean
    }

    class JwtTokenGeneratorService {
        +generate(data: TokenGenerationData) GeneratedToken
    }

    class AccountsExceptionFilter {
        +catch(exception, host) void
    }

    class AccountsJsonFile {
        seed.json
    }

    AccountController --> CreateAccountService
    AuthController --> LoginService

    CreateAccountService --> AccountRepository
    CreateAccountService --> PasswordHasher
    CreateAccountService ..> AccountTypeDefinition : valida atributos
    LoginService --> AccountRepository
    LoginService --> PasswordHasher
    LoginService --> TokenGenerator

    JsonAccountRepository ..|> AccountRepository
    PlaceholderPasswordHasher ..|> PasswordHasher
    JwtTokenGeneratorService ..|> TokenGenerator

    JsonAccountRepository --> AccountsJsonFile

    Account --> UserType
    Account --> AccountTypeDefinition : usa registro
    Account --> AccountAttributes
    CreateAccountDto --> UserType
    AccountResponseDto --> UserType
```

## Observações

1. `AccountRepository`, `PasswordHasher` e `TokenGenerator` são portas de domínio declaradas como classes abstratas e injetadas pelo próprio tipo, sem `@Inject(Symbol)`.
2. O Serviço de Contas é apenas emissor de JWT. Validação do token, logout e revogação do `jti` ficam no API Gateway (ADR-0007).
3. A senha original não deve ser armazenada. A entidade `Account` mantém somente `passwordHash`.
4. Tipos de conta são dados de configuração em `domain/account-type.ts`: cada tipo declara seus `acceptedAttributes` e uma validação opcional (que cobre campos obrigatórios e regras específicas). A entidade `Account` guarda esses campos em `attributes`, de forma genérica, e expõe `oab` apenas como atalho de compatibilidade com o contrato atual.
5. Para adicionar um novo tipo de conta, basta incluir o membro em `UserType`, a definição em `ACCOUNT_TYPE_DEFINITIONS` (o `Record` obriga o compilador a cobrar isso) e os campos específicos no `CreateAccountDto`/`AccountController`. Entidade, repositório e serviços de aplicação permanecem inalterados.
6. `PlaceholderPasswordHasher` é provisório e compara a senha em texto puro; a troca por bcrypt está prevista para a Fase 2.
7. As portas `PasswordResetTokenRepository`, `PasswordResetTokenGenerator` e `PasswordResetNotifier` existem apenas como preparação para a Fase 3; nenhuma implementação ou rota está registrada ainda.
8. A persistência em arquivos JSON é provisória e pressupõe, nesta etapa, uma execução controlada com uma única instância da aplicação.
9. Os DTOs de saída (`AccountResponseDto` e `AuthResponseDto`) são classes puras, apenas com dados, seguindo o padrão dos demais serviços.
10. `POST /auth/login` ainda responde 201 (padrão do Nest para POST); a Fase 2 prevê `@HttpCode(200)`.
11. `domain/password-policy.ts` e `WeakPassword` existem, mas a política ainda não é aplicada no `CreateAccountService`; isso entra na Fase 2.
