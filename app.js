const SUPABASE_URL ='https://lhwllxhxnemqfbgiriih.supabase.co';
const SUPABASE_KEY = 'sb_publishable_AZE196SZhSF5pODyBwO-jQ_84ku4-9s';
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

async function carregarTarefas(){
    const {data, error} = await db
        .from ('tarefas')
        .select('*')
        .order('prazo', {ascending: true});


    if(error){
        console.error('Erro ao carregar tarefas:', error.message);
        return[];

    }
    return data;
    
}
const NOMES_ESTADO = { 'a-fazer': 'A fazer', 'em-curso': 'Em curso', 'feito': 'Feito' };

// Funções de ajuda
function esc(texto) {               // impede que texto escrito por alguém vire código HTML
  const div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}

function formatarData(prazo) {      // '2026-12-10' -> '10/12/2026'
  return new Date(prazo + 'T00:00:00').toLocaleDateString('pt-PT');
}

function diasAtePrazo(prazo) {      // número negativo = o prazo já passou
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const dataPrazo = new Date(prazo + 'T00:00:00');
  return Math.round((dataPrazo - hoje) / 86400000); // 86400000 ms = 1 dia
}

function textoPrazo(dias) {
  if (dias === 0) return 'termina hoje';
  if (dias === 1) return 'falta 1 dia';
  if (dias > 1) return `faltam ${dias} dias`;
  if (dias === -1) return 'atrasada há 1 dia';
  return `atrasada há ${-dias} dias`;
}

// Desenhar os cartões na página
function mostrarTarefas(tarefas) {
  const lista = document.getElementById('lista');

  if (tarefas.length === 0) {
    lista.innerHTML = '<p>Não há tarefas.</p>';
    return;
  }

  lista.innerHTML = tarefas.map(t => {
    const dias = diasAtePrazo(t.prazo);
    const atrasada = dias < 0 && t.estado !== 'feito';
    const prazoTxt = t.estado === 'feito' ? 'concluída' : textoPrazo(dias);

    return `
      <article class="cartao ${atrasada ? 'atrasada' : ''}">
        <h2>${esc(t.titulo)}</h2>
        <p class="depto">${esc(t.departamento)}</p>
        <p>👤 ${esc(t.responsavel)}</p>
        <p class="${atrasada ? 'aviso' : ''}">📅 ${formatarData(t.prazo)} · ${prazoTxt}</p>
          <select class="estado estado-${t.estado}" data-id="${t.id}" aria-label="Mudar estado">
          <option value="a-fazer" ${t.estado === 'a-fazer' ? 'selected' : ''}>A fazer</option>
          <option value="em-curso" ${t.estado === 'em-curso' ? 'selected' : ''}>Em curso</option>
          <option value="feito" ${t.estado === 'feito' ? 'selected' : ''}>Feito</option>
        </select>
      </article>`;
  }).join('');
}

//  Filtros (funcionam em conjunto)
let todasAsTarefas = [];

const filtroDepartamento = document.getElementById('filtro-departamento');
const filtroEstado = document.getElementById('filtro-estado');

function aplicarFiltros() {
  const depto = filtroDepartamento.value;   // '' quer dizer "Todos"
  const estado = filtroEstado.value;

  const filtradas = todasAsTarefas.filter(t =>
    (depto === '' || t.departamento === depto) &&
    (estado === '' || t.estado === estado)
  );
  mostrarTarefas(filtradas);
}

filtroDepartamento.addEventListener('change', aplicarFiltros);
filtroEstado.addEventListener('change', aplicarFiltros);

// Mudar o estado de uma tarefa
document.getElementById('lista').addEventListener('change', async (evento) => {
  const select = evento.target;
  if (!select.matches('select.estado')) return;   // só nos interessam os selects de estado

  const id = Number(select.dataset.id);
  const novoEstado = select.value;

  const { error } = await db.from('tarefas').update({ estado: novoEstado }).eq('id', id);

  if (error) {
    alert('Não foi possível mudar o estado: ' + error.message);
    aplicarFiltros();   // volta a desenhar com o estado antigo
    return;
  }

  const tarefa = todasAsTarefas.find(t => t.id === id);  // atualizar a cópia local
  tarefa.estado = novoEstado;
  aplicarFiltros();                                       // e voltar a desenhar
});


// Pop-up "Nova tarefa"
const dialogo = document.getElementById('dialogo-tarefa');
const form = document.getElementById('form-tarefa');
const erroForm = document.getElementById('erro-form');

document.getElementById('btn-nova').addEventListener('click', () => {
  form.reset();              // limpar o que lá estava
  erroForm.textContent = '';
  dialogo.showModal();       // abrir como pop-up (fundo escuro, Esc fecha)
});

document.getElementById('btn-cancelar').addEventListener('click', () => dialogo.close());

form.addEventListener('submit', async (evento) => {
  evento.preventDefault();   // o formulário não recarrega a página

  // Lê todos os campos com "name" para um objeto: { titulo: '...', prazo: '...', ... }
  const dados = Object.fromEntries(new FormData(form));
  dados.titulo = dados.titulo.trim();
  dados.responsavel = dados.responsavel.trim();
  dados.descricao = dados.descricao.trim() || null;   // vazio -> null

  if (!dados.titulo || !dados.responsavel) {
    erroForm.textContent = 'Título e responsável não podem estar vazios.';
    return;
  }
  if (diasAtePrazo(dados.prazo) < 0) {
    erroForm.textContent = 'O prazo não pode ser no passado.';
    return;
  }

  const { error } = await db.from('tarefas').insert(dados);
  if (error) {
    erroForm.textContent = 'Erro ao guardar: ' + error.message;
    return;
  }

  todasAsTarefas = await carregarTarefas();   // recarregar, já ordenado por prazo
  aplicarFiltros();
  dialogo.close();
});


//  Arrancar a app
async function iniciar() {
  todasAsTarefas = await carregarTarefas();
  aplicarFiltros();
}
iniciar();