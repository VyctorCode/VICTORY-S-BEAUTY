let editandoId = null
let imagemTemp = null

const dropArea = document.getElementById("drop-area")
const preview = document.getElementById("preview")

// DETECTA CELULAR
function isMobile(){
return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
}

// MOSTRA CAMPO LINK NO MOBILE
if(isMobile()){
document.getElementById("imagemUrl").style.display = "block"
}

// PREVIEW
function mostrarPreview(file){
const url = URL.createObjectURL(file)
preview.src = url
preview.style.display = "block"
}

// COLAR IMAGEM (PC)
document.addEventListener("paste", (event) => {

const items = event.clipboardData.items

for (let i = 0; i < items.length; i++) {

if (items[i].type.indexOf("image") !== -1) {

const file = items[i].getAsFile()
imagemTemp = file
mostrarPreview(file)

alert("Imagem colada!")

}

}

})

// DRAG & DROP
dropArea.addEventListener("dragover", (e)=>{
e.preventDefault()
dropArea.style.borderColor = "#999"
})

dropArea.addEventListener("dragleave", ()=>{
dropArea.style.borderColor = "#ccc"
})

dropArea.addEventListener("drop", (e)=>{
e.preventDefault()

const file = e.dataTransfer.files[0]

if(file){
imagemTemp = file
mostrarPreview(file)
}

})

// CLICK
dropArea.addEventListener("click", ()=>{
document.getElementById("imagemFile").click()
})

// INPUT
document.getElementById("imagemFile").addEventListener("change", (e)=>{
const file = e.target.files[0]
if(file){
imagemTemp = file
mostrarPreview(file)
}
})

async function adicionarProduto(){

const nome = document.getElementById("nome").value
const categoria = document.getElementById("categoria").value
const preco = document.getElementById("preco").value
const precoAntigo = document.getElementById("precoAntigo").value
const descricao = document.getElementById("descricao").value
const promocao = document.getElementById("promocao").checked
const imagemUrl = document.getElementById("imagemUrl").value

if(!nome || !preco){
alert("Preencha nome e preço")
return
}

let imagemFinal = ""

// PRIORIDADE: LINK (mobile)
if(imagemUrl){
imagemFinal = imagemUrl
}

// UPLOAD
else if(imagemTemp){

const nomeArquivo = Date.now() + "-" + imagemTemp.name

const { error } = await supabase
.storage
.from("produtos")
.upload(nomeArquivo, imagemTemp)

if(error){
alert("Erro ao enviar imagem")
console.error(error)
return
}

const { data } = supabase
.storage
.from("produtos")
.getPublicUrl(nomeArquivo)

imagemFinal = data.publicUrl

}

// EDITANDO
else if(editandoId){

const { data } = await supabase
.from("produtos")
.select("imagem")
.eq("id", editandoId)
.single()

imagemFinal = data.imagem

}else{
alert("Adicione uma imagem!")
return
}

// SALVAR
if(editandoId){

await supabase
.from("produtos")
.update({
nome,
categoria,
preco,
preco_antigo:precoAntigo,
imagem: imagemFinal,
descricao,
promocao
})
.eq("id",editandoId)

editandoId = null

}else{

await supabase
.from("produtos")
.insert([{
nome,
categoria,
preco,
preco_antigo:precoAntigo,
imagem: imagemFinal,
descricao,
promocao
}])

}

limparFormulario()
renderizarProdutos()

}

function limparFormulario(){

document.getElementById("nome").value=""
document.getElementById("categoria").value=""
document.getElementById("preco").value=""
document.getElementById("precoAntigo").value=""
document.getElementById("imagemFile").value=""
document.getElementById("imagemUrl").value=""
document.getElementById("descricao").value=""
document.getElementById("promocao").checked=false

preview.style.display = "none"
imagemTemp = null

}

async function renderizarProdutos(){

const { data } = await supabase
.from("produtos")
.select("*")
.order("id",{ascending:false})

const lista = document.getElementById("lista-produtos")

lista.innerHTML=""

data.forEach((produto)=>{

const item = document.createElement("div")

item.className="produto-admin"

item.innerHTML = `
<img src="${produto.imagem}" width="60">

<div>
<strong>${produto.nome}</strong>

${
produto.promocao
? `
<p style="text-decoration: line-through; color: gray;">
R$ ${produto.preco_antigo}
</p>

<p style="color: red; font-weight: bold;">
R$ ${produto.preco}
</p>

<span style="
background: #ff4d6d;
color: white;
padding: 2px 6px;
border-radius: 6px;
font-size: 12px;
">
Promoção
</span>
`
: `
<p>R$ ${produto.preco}</p>
`
}

</div>

<button onclick="editarProduto(${produto.id})">
Editar
</button>

<button onclick="excluirProduto(${produto.id})">
Excluir
</button>
`

lista.appendChild(item)

})

}

async function editarProduto(id){

const { data } = await supabase
.from("produtos")
.select("*")
.eq("id",id)
.single()

document.getElementById("nome").value = data.nome
document.getElementById("categoria").value = data.categoria
document.getElementById("preco").value = data.preco
document.getElementById("precoAntigo").value = data.preco_antigo
document.getElementById("descricao").value = data.descricao
document.getElementById("promocao").checked = data.promocao

editandoId = id

window.scrollTo({
top:0,
behavior:"smooth"
})

}

async function excluirProduto(id){

if(!confirm("Deseja excluir este produto?")) return

await supabase
.from("produtos")
.delete()
.eq("id",id)

renderizarProdutos()

}

function logout(){
alert("Logout realizado")
}

renderizarProdutos()