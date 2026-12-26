# SPEC — Sistema de Controle de Estoque (Projeto Integrador Full Stack)

## Objetivo
Aplicação Full Stack de gestão de estoque (Fornecedores, Produtos e Associação N:N), construída em 2 camadas:
- **Camada 1 (Core — Obrigatória):** 100% funcional localmente, atendendo aos 9 cenários BDD e testada no Insomnia.
- **Camada 2 (10x — Portfólio/Diferencial):** Aplicada somente após a Camada 1 estar pronta e commitada (Dashboard de BI, Docker, Testes BDD + CI no GitHub Actions).

## Arquitetura (Monorepo)
/
├── README.md        # Contém cabeçalho exigido pela Faculdade Gran + instruções de uso
├── SPEC.md          # Este arquivo
├── backend/         # Node.js LTS + Express + Prisma + SQLite + Zod + Multer + CORS
├── frontend/        # React + Vite + CSS puro organizado (script "start": "vite")
└── insomnia/        # Coleção exportada com testes de todas as rotas

## Modelo de Dados (Prisma + SQLite)

### 1. Fornecedor (`Supplier`)
- `id`: Int (PK, autoincrement)
- `nomeEmpresa`: String (obrigatório)
- `cnpj`: String (obrigatório, único — validação de formato/duplicidade)
- `endereco`: String (obrigatório)
- `telefone`: String (obrigatório — aceitar 10 ou 11 dígitos)
- `email`: String (obrigatório — formato válido)
- `contatoPrincipal`: String (obrigatório)
- `createdAt`: DateTime

### 2. Produto (`Product`)
- `id`: Int (PK, autoincrement)
- `nome`: String (obrigatório)
- `codigoBarras`: String (obrigatório, único — bloqueio de cadastro duplicado)
- `descricao`: String (obrigatório)
- `preco`: Float (obrigatório, >= 0)
- `quantidadeEstoque`: Int (padrão 0, >= 0)
- `categoria`: String (obrigatório — lista pré-definida + opção "Outro" com texto livre)
- `dataValidade`: DateTime? (opcional)
- `imagemUrl`: String? (opcional — upload local via multer em `/uploads`, apenas jpg/png/webp até 2MB)
- `createdAt`: DateTime

### 3. Associação Produto–Fornecedor (`ProductSupplier` — N:N)
- `productId`: Int (FK -> Product, onDelete: Cascade)
- `supplierId`: Int (FK -> Supplier, onDelete: Cascade)
- Chave primária composta `@@id([productId, supplierId])` (impede duplicidade no banco)

## Regras de Negócio e Mensagens BDD (exatas)
1. **Fornecedor:**
   - Sucesso: `"Fornecedor cadastrado com sucesso!"`
   - CNPJ duplicado: `"Fornecedor com esse CNPJ já está cadastrado!"`
   - Campos inválidos/vazios: bloquear envio e exibir erro ao lado de cada campo.
2. **Produto:**
   - Sucesso: `"Produto cadastrado com sucesso!"`
   - Código de barras duplicado: `"Produto com este código de barras já está cadastrado!"`
   - Campos inválidos/vazios: bloquear envio e exibir erro ao lado de cada campo.
3. **Associação:**
   - Associar sucesso: `"Fornecedor associado com sucesso ao produto!"`
   - Já associado: `"Fornecedor já está associado a este produto!"`
   - Desassociar sucesso: `"Fornecedor desassociado com sucesso!"`
   - Consultas nos 2 sentidos: listar fornecedores de um produto E listar produtos de um fornecedor.

## Rotas da API (REST — `/api/...`)
- `GET/POST/PUT/DELETE /api/fornecedores`
- `GET/POST/PUT/DELETE /api/produtos`
- `POST /api/associacoes` (body: `{ productId, supplierId }`)
- `DELETE /api/associacoes/:productId/:supplierId`
- `GET /api/produtos/:id/fornecedores`
- `GET /api/fornecedores/:id/produtos`

## Segurança Básica (desde a Camada 1)
- Variáveis de ambiente em `.env` (nunca subir `.env` nem `dev.db` real sensível no Git — usar `.env.example`).
- Validação de entrada no backend com Zod (não confiar só na validação do frontend).
- Queries parametrizadas via Prisma (proteção contra SQL Injection).
- CORS configurado para a origem do frontend.
- Validação de MIME type e tamanho no upload de imagem.

## Camada 2 (10x — Somente após Camada 1 concluída)
1. **Mini-BI (Dashboard):** Rota `GET /api/dashboard` + tela inicial com 4 cards: total de produtos, valor total em estoque (`preco * quantidadeEstoque`), produtos com estoque baixo (`<= 5`) ou próximos do vencimento, e top fornecedores por quantidade de produtos.
2. **Containers (Nuvem/DevOps):** `Dockerfile` (back e front) + `docker-compose.yml` com volume persistente para o SQLite e `/uploads`.
3. **Testes + CI:** Testes automatizados (Vitest + Supertest) cobrindo os 9 cenários BDD + workflow do GitHub Actions rodando a cada push.