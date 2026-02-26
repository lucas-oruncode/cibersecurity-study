# CyberStudy Hub

Plataforma simples para estudos de ciberseguranca com:

- Pagina principal publica (somente leitura para visitantes)
- Login para permitir criacao e edicao de conteudo
- Topicos e subtopicos organizados em menu lateral
- Barra de titulo fixa e navbar com abas de navegacao dos topicos abertos
- Fechamento de abas na navbar
- Estrutura em componentes no frontend para padronizacao
- Conteudo em Markdown (titulos, listas, blocos de codigo, links)
- Links internos entre topicos/subtopicos com sugestao ao digitar `[[`
- Exclusao de topicos e subtopicos para usuarios autenticados

## Stack

- Frontend: React + Tailwind + Vite
- Backend: Python + Django + Django REST Framework
- Banco: MySQL
- Orquestracao: Docker Compose

## Arquitetura (simples e eficaz)

- `frontend/`: interface web
  - Componentes: `HeaderBar`, `TopNavTabs`, `SidebarTree`, `HomePage`, `TopicPage`, `AuthPanel`, `TopicForm`
- `backend/`: API REST e regras de permissao
  - Leitura publica para topicos
  - Escrita apenas para usuario autenticado por token
- `docker-compose.yml`: sobe `frontend`, `backend` e `db`

## Como rodar localmente

Requisitos:

- Docker
- Docker Compose

Configure as variaveis de ambiente:

```bash
cp .env.example .env
```

Depois edite o arquivo `.env` com suas senhas/chaves.

Suba todos os servicos:

```bash
docker compose up --build
```

Acessos:

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000/api
- Admin Django: http://localhost:8000/admin

Usuario inicial (criado automaticamente pelo container backend):

- Usuario: valor de `DJANGO_SUPERUSER_USERNAME` no `.env`
- Senha: valor de `DJANGO_SUPERUSER_PASSWORD` no `.env`

Observacao: o arquivo `.env` esta no `.gitignore` e nao deve ser enviado para o GitHub.

## Fluxo de uso

1. Entre com usuario/senha no painel de login.
2. Na Home, clique em `Adicionar novo topico`.
3. Abra um topico e use `Adicionar subtopico` para aprofundar o conteudo.
4. Navegue pelos topicos e subtopicos no menu lateral e na navbar de abas.
5. No editor, digite `[[` para receber sugestoes de topicos/subtopicos e inserir link interno.
6. Clique em um link interno no conteudo para abrir o item em uma aba interna do sistema.

## API principal

- `POST /api/auth/login/`
- `POST /api/auth/logout/`
- `GET /api/topics/`
- `POST /api/topics/` (autenticado)
- `PUT /api/topics/{id}/` (autenticado)
- `DELETE /api/topics/{id}/` (autenticado)
- `POST /api/topics/{parent_id}/subtopics/` (autenticado)

## Seguranca e boas praticas aplicadas

- Permissao de escrita restrita a usuario autenticado
- Token auth no backend
- Senhas nao hardcoded no codigo Python (via variaveis de ambiente)
- CORS configuravel por ambiente
- Estrutura modular de componentes e API

## Melhorias recomendadas

- Trocar `runserver` por `gunicorn` em producao
- Usar HTTPS e reverse proxy (Nginx)
- Implementar pagina de cadastro de usuarios com fluxo aprovado
- Adicionar testes automatizados (backend e frontend)
