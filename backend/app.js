// Base: supabaseBack, professor Américo Sampaio. Adaptado para o terceiro projeto.
const express = require('express');
const supabaseClient = require('@supabase/supabase-js');
const morgan = require('morgan');
const cors = require('cors');
const app = express();
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:8080' }));
app.use(morgan('combined'));
app.use(express.json());
const supabase = supabaseClient.createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

function product(body) {
    const {name, description, price} = body || {};
    if (typeof name !== 'string' || !name.trim() || typeof description !== 'string' || !description.trim() || typeof price !== 'number' || !Number.isFinite(price) || price < 0) return null;
    return {name: name.trim(), description: description.trim(), price};
}
const route = fn => async (req,res,next) => { try { await fn(req,res); } catch(err) { next(err); } };
function result(res, data, error, status=200) {
    if (error) { console.error(error.message); return res.status(500).json({error:'Erro ao acessar o banco de dados.'}); }
    if (data === null) return res.status(404).json({error:'Produto não encontrado.'});
    return res.status(status).json(data);
}
app.param('id', (req,res,next,id) => /^\d+$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id)>0 ? next() : res.status(400).json({error:'ID inválido.'}));
app.get('/products', route(async (req,res) => {
    const {data,error} = await supabase.from('products').select().order('id');
    result(res,data,error);
}));
app.get('/products/:id', route(async (req,res) => {
    const {data,error} = await supabase.from('products').select().eq('id',req.params.id).maybeSingle();
    result(res,data,error);
}));
app.post('/products', route(async (req,res) => {
    const values = product(req.body);
    if (!values) return res.status(400).json({error:'Informe nome, descrição e preço válido.'});
    const {data,error} = await supabase.from('products').insert(values).select().single();
    result(res,data,error,201);
}));
app.put('/products/:id', route(async (req,res) => {
    const values = product(req.body);
    if (!values) return res.status(400).json({error:'Informe nome, descrição e preço válido.'});
    const {data,error} = await supabase.from('products').update(values).eq('id',req.params.id).select().maybeSingle();
    result(res,data,error);
}));
app.delete('/products/:id', route(async (req,res) => {
    const {data,error} = await supabase.from('products').delete().eq('id',req.params.id).select().maybeSingle();
    result(res,data,error);
}));
app.get('/', (req,res) => res.json({message:'API de produtos em operação'}));
app.use((req,res)=>res.status(404).json({error:'Rota não encontrada.'}));
app.use((err,req,res,next)=>{ console.error(err.message); res.status(err.status===400?400:500).json({error:'Não foi possível processar a requisição.'}); });
const PORT = process.env.PORT || 3000;
app.listen(PORT,'0.0.0.0',()=>console.log(`API em operação na porta ${PORT}`));
