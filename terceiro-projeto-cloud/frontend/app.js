// Base: supabasefront, professor Américo Sampaio. CRUD completo.
const productList = document.querySelector('#products');
const addProductForm = document.querySelector('#add-product-form');
const status = document.querySelector('#status');
let editingId = null;
const money = value => Number(value).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
function message(text, error=false) { status.textContent=text; status.className=error?'error':'success'; }
async function request(path, options={}) {
  const response = await fetch(API_URL + path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Falha na requisição');
  return data;
}
function cell(row,value) { const td=document.createElement('td'); td.textContent=value; row.append(td); return td; }
async function fetchProducts() {
  const products = await request('/products');
  productList.replaceChildren();
  document.querySelector('#count').textContent=`(${products.length})`;
  for(const product of products) {
    const row=document.createElement('tr');
    cell(row,product.id); cell(row,product.name); cell(row,product.description ?? ''); cell(row,money(product.price));
    const actions=cell(row,''); actions.className='actions';
    const updateButton=document.createElement('button'); updateButton.textContent='Editar'; updateButton.className='secondary'; updateButton.onclick=()=>editProduct(product);
    const deleteButton=document.createElement('button'); deleteButton.textContent='Excluir'; deleteButton.className='danger'; deleteButton.onclick=async()=>{
      if(!confirm(`Excluir ${product.name}?`)) return;
      try { await deleteProduct(product.id); if(editingId===product.id) resetForm(); await fetchProducts(); clearSearch(); message('Produto excluído.'); } catch(e){message(e.message,true);}
    };
    actions.append(updateButton,deleteButton); productList.append(row);
  }
  if(!products.length){const row=document.createElement('tr');cell(row,'Nenhum produto cadastrado.').colSpan=5;productList.append(row);}
}
function editProduct(p){editingId=p.id;addProductForm.elements.name.value=p.name;addProductForm.elements.description.value=p.description??'';addProductForm.elements.price.value=p.price;document.querySelector('#form-title').textContent=`Editar produto #${p.id}`;document.querySelector('#save').textContent='Salvar alterações';document.querySelector('#cancel').hidden=false;addProductForm.scrollIntoView({behavior:'smooth'});}
function resetForm(){editingId=null;addProductForm.reset();document.querySelector('#form-title').textContent='Cadastrar produto';document.querySelector('#save').textContent='Cadastrar';document.querySelector('#cancel').hidden=true;}
function clearSearch(){document.querySelector('#search-result').textContent='Informe o ID para consultar um produto.';}
async function addProduct(values){return request('/products',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values)});}
async function updateProduct(id,values){return request('/products/'+id,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(values)});}
async function deleteProduct(id){return request('/products/'+id,{method:'DELETE'});}
addProductForm.addEventListener('submit',async event=>{
 event.preventDefault();const values={name:addProductForm.elements.name.value,description:addProductForm.elements.description.value,price:Number(addProductForm.elements.price.value)};const isEdit=editingId!==null;
 const button=document.querySelector('#save');button.disabled=true;
 try{if(isEdit) await updateProduct(editingId,values);else await addProduct(values);resetForm();clearSearch();await fetchProducts();message(isEdit?'Produto atualizado.':'Produto cadastrado.');}catch(e){message(e.message,true);}finally{button.disabled=false;}
});
document.querySelector('#cancel').onclick=resetForm;
document.querySelector('#refresh').onclick=()=>fetchProducts().catch(e=>message(e.message,true));
document.querySelector('#search-form').addEventListener('submit',async event=>{
 event.preventDefault(); const output=document.querySelector('#search-result');
 try{const p=await request('/products/'+document.querySelector('#search-id').value);output.replaceChildren();for(const value of [`#${p.id} — ${p.name}`,p.description??'',money(p.price)]){const line=document.createElement('p');line.textContent=value;output.append(line);}}catch(e){output.textContent=e.message;}
});
fetchProducts().catch(e=>message('Não foi possível conectar à API: '+e.message,true));
