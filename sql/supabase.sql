create table public.tarefas (
  id           bigint generated always as identity primary key,
  titulo       text not null,
  descricao    text,
  departamento text not null check (departamento in (
                 'Técnico e Desenvolvimento', 'Marketing e Design',
                 'Relações Externas', 'Recursos Humanos')),
  responsavel  text not null,
  prazo        date not null,
  estado       text not null default 'a-fazer'
                 check (estado in ('a-fazer', 'em-curso', 'feito')),
  prioridade   text not null default 'media'
                 check (prioridade in ('alta', 'media', 'baixa')),
  criada_em    timestamptz not null default now()
);


-- Camada 1: o papel anon (o teu site) pode usar a tabela?
grant select, insert, update, delete on public.tarefas to anon, authenticated;

-- Camada 2: que linhas pode ver e mudar?
alter table public.tarefas enable row level security;

create policy "Todos podem ler" on public.tarefas
  for select to anon, authenticated using (true);
create policy "Todos podem criar" on public.tarefas
  for insert to anon, authenticated with check (true);
create policy "Todos podem alterar" on public.tarefas
  for update to anon, authenticated using (true) with check (true);
create policy "Todos podem apagar" on public.tarefas
  for delete to anon, authenticated using (true);


  insert into public.tarefas (titulo, descricao, departamento, responsavel, prazo, estado, prioridade) values
  ('Atualizar o site da IJE', 'Rever textos e fotos da página inicial.', 'Técnico e Desenvolvimento', 'Ana Silva', current_date + 5, 'em-curso', 'alta'),
  ('Corrigir formulário de contacto', null, 'Técnico e Desenvolvimento', 'Bruno Reis', current_date - 2, 'a-fazer', 'alta'),
  ('Cartaz do workshop de Arduino', 'Versão para Instagram e para imprimir.', 'Marketing e Design', 'Rita Costa', current_date + 2, 'a-fazer', 'media'),
  ('Publicar balanço do semestre', null, 'Marketing e Design', 'Tiago Lopes', current_date - 7, 'feito', 'baixa'),
  ('Contactar 5 empresas para parcerias', 'Lista partilhada no Drive.', 'Relações Externas', 'Inês Martins', current_date, 'em-curso', 'alta'),
  ('Enviar agradecimentos aos oradores', null, 'Relações Externas', 'Pedro Sousa', current_date - 1, 'feito', 'media'),
  ('Preparar entrevistas de recrutamento', 'Guião e horários.', 'Recursos Humanos', 'Marta Fonseca', current_date + 10, 'a-fazer', 'media'),
  ('Organizar jantar de equipa', null, 'Recursos Humanos', 'Rui Almeida', current_date + 14, 'a-fazer', 'baixa');