const SUPABASE_URL ='https://lhwllxhxnemqfbgiriih.supabase.co';
const SUPABASE_KEY = 'sb_publishable_AZE196SZhSF5pODyBwO-jQ_84ku4-9s';
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

async function carregarTarefas(){
    const {data, error} = await db
        .from ('tarefas')
        .select('*')
        .order('prazo', {ascending: true});


    if(error){
        console.error('Erro ao carregar tarefas:', error.menssage);
        return[];

    }
    return data;
    
}
carregarTarefas().then(tarefas => console.table (tarefas));
