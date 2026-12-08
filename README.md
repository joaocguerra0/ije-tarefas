# Tarefas IJE

Aplicação web para ver e gerir as tarefas dos membros da IJE, feita para o desafio técnico do departamento Técnico e Desenvolvimento.

🔗 **Online:** https://joaocguerra0.github.io/ije-tarefas/

## O que faz
- Lista de tarefas em cartões, ordenada por prazo (título, departamento, responsável, prazo e estado).
- Tarefas atrasadas a vermelho (prazo passado e estado diferente de "feito"), com contagem de dias.
- Filtros por departamento e por estado, que funcionam em conjunto.
- Criar uma tarefa nova num pop-up com validação.
- Mudar o estado de uma tarefa diretamente no cartão.
- Adaptada ao telemóvel.
- Painel do projeto: progresso geral e por departamento, tarefas atrasadas e selo "Concluído" (por equipa, sem rankings individuais).

## Como correr
1. `git clone https://github.com/joaocguerra0/ije-tarefas.git`
2. Abrir o `index.html` no browser (ou com a extensão Live Server do VS Code).

Não é preciso instalar nada: a biblioteca do Supabase vem por CDN e a base de dados já está online.
Para usar uma base de dados própria: criar um projeto no Supabase, correr o `sql/supabase.sql`
no SQL Editor e trocar `SUPABASE_URL` e `SUPABASE_KEY` no início do `app.js`.

## Tecnologias e decisões
- **HTML, CSS e JavaScript simples**, sem frameworks nem build: para um projeto deste tamanho , a meu ver,chega, e é fácil de correr.
- **Supabase (PostgreSQL):** todos os membros veem as mesmas tarefas. Com localStorage, cada pessoa só veria as do seu browser.
- **Segurança:** a chave publishable está no código de propósito, porque só tem as permissões que o RLS
  (Row Level Security) deixa. A chave secreta nunca é usada no site. O texto escrito pelos utilizadores
  passa pela função `esc()` antes de entrar no HTML, para evitar XSS.
- **Validação em 3 camadas:** HTML (`required`), JavaScript (só espaços, prazo no passado) e base de dados (`not null`, `check`).
- **Filtros em JavaScript:** as tarefas já estão em memória, por isso filtrar é instantâneo e não faz pedidos à rede.
- **GitHub Pages:** o site é só ficheiros estáticos, por isso pode ser publicado diretamente a partir do repositório.

## Estrutura
- `index.html`: estrutura da página e pop-up do formulário
- `style.css`: aspeto e adaptação ao telemóvel
- `app.js`: ligação ao Supabase, cartões, filtros, criar tarefa e mudar estado
- `sql/supabase.sql`: tabela, permissões (GRANT + RLS) e dados de exemplo

## O que ficou por fazer
- **Login:** neste momento, qualquer pessoa com o link pode criar e alterar tarefas. O próximo passo seria
  usar o Supabase Auth para gerir quem entra e o que pode ver.
- Pop-up de detalhes, editar e apagar tarefas.
- Painel de progresso por departamento.
- Testes automáticos.

## Uso de IA
Usei IA (Claude) como apoio: guiou-me e ajudou-me no código que escrevi.