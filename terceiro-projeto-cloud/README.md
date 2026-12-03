# StockManager — Terceiro Projeto Cloud
Base: supabaseBack e supabasefront do professor Américo Sampaio, adaptados para os requisitos do terceiro projeto.

## Banco
Crie um projeto no Supabase e execute `banco.sql` uma vez no SQL Editor. RLS fica habilitado; o backend usa chave secret/service_role, nunca enviada ao frontend ou GitHub. O preço usa numeric para preservar centavos.

## Teste local
Node 24 recomendado. Em backend, copie `.env.example` para `.env` e preencha SUPABASE_URL e SUPABASE_KEY (secret ou service_role). Execute `npm install` e `npm start`. Em outro terminal, na pasta frontend, execute `python -m http.server 8080` (ou `python3 -m http.server 8080`). Abra http://localhost:8080. Teste listar, cadastrar, consultar ID, editar e excluir. 

## AWS
Duas EC2 Amazon Linux 2023 separadas. Backend: instalar Git e Node 24, clonar repositório, entrar em backend, npm install, configurar .env (FRONTEND_ORIGIN=http://IP_FRONTEND), npm start. Liberar TCP 3000 para o IP do navegador de demonstração. Frontend: instalar Apache (`sudo dnf install httpd git -y`), clonar repositório, editar frontend/config.js para http://IP_BACKEND:3000, copiar os arquivos com `sudo cp frontend/* /var/www/html/`, executar `sudo systemctl enable --now httpd`, liberar TCP 80 para o navegador. Abrir http://IP_FRONTEND. O navegador chama diretamente a API na outra EC2. Não exponha SSH indiscriminadamente. API sem autenticação de usuários: apenas dados fictícios, acesso restrito e remoção dos recursos após avaliação.

## Rotas
GET /products; GET /products/:id; POST /products; PUT /products/:id; DELETE /products/:id. POST e PUT recebem JSON com name, description e price. Todas retornam JSON.
