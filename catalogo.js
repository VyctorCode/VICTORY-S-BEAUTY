const gridPromocoes = document.getElementById("grid-promocoes")
const gridPerfumes = document.getElementById("grid-perfumes")
const gridCosmeticos = document.getElementById("grid-cosmeticos")

// Carrinho
let carrinho = []
let produtoAtual = null
let quantidadeAtual = 1

// Carregar produtos
async function carregarProdutos() {
  const { data, error } = await supabase
    .from("produtos")
    .select("*")
    .order("id", { ascending: false })

  if (error) {
    console.error("Erro ao buscar produtos:", error)
    return
  }

  if (!data) return

  data.forEach(produto => {
    const nome = produto.nome || "Produto"
    const categoria = produto.categoria || ""
    const imagem = produto.imagem || ""
    const preco = produto.preco || 0
    const precoAntigo = produto.preco_antigo || ""
    const promocao = produto.promocao || false
    const descricao = produto.descricao || "Produto de alta qualidade Bloom."

    const card = document.createElement("div")
    card.className = "produto-card"

    card.innerHTML = `
      ${promocao ? `<div class="selo">Promocao</div>` : ``}
      <div class="produto-imagem">
        <img src="${imagem}" alt="${nome}">
      </div>
      <h3>${nome}</h3>
      <p>${categoria}</p>
      ${promocao
        ? `<p style="text-decoration: line-through; color: gray; font-size:13px;">R$ ${precoAntigo}</p>
           <p class="preco">R$ ${preco}</p>`
        : `<p class="preco">R$ ${preco}</p>`
      }
      <button class="btn-comprar" onclick="event.stopPropagation()">
        <i class="fa-solid fa-eye"></i>
        Ver Detalhes
      </button>
    `

    // Clique no card ou botao abre modal
    card.onclick = () => abrirModalProduto({
      nome,
      categoria,
      imagem,
      preco,
      precoAntigo,
      promocao,
      descricao
    })

    const botao = card.querySelector(".btn-comprar")
    botao.onclick = (e) => {
      e.stopPropagation()
      abrirModalProduto({
        nome,
        categoria,
        imagem,
        preco,
        precoAntigo,
        promocao,
        descricao
      })
    }

    if (promocao && gridPromocoes) {
      gridPromocoes.appendChild(card)
    } else if (categoria.toLowerCase().includes("perfume") && gridPerfumes) {
      gridPerfumes.appendChild(card)
    } else if (gridCosmeticos) {
      gridCosmeticos.appendChild(card)
    }
  })
}

// Modal do Produto
function abrirModalProduto(produto) {
  produtoAtual = produto
  quantidadeAtual = 1

  document.getElementById("modal-img").src = produto.imagem
  document.getElementById("modal-nome").textContent = produto.nome
  document.getElementById("modal-categoria").textContent = produto.categoria
  document.getElementById("modal-descricao").textContent = produto.descricao
  document.getElementById("modal-preco").textContent = `R$ ${produto.preco}`
  document.getElementById("modal-qtd").textContent = quantidadeAtual

  const precoAntigoEl = document.getElementById("modal-preco-antigo")
  if (produto.promocao && produto.precoAntigo) {
    precoAntigoEl.textContent = `R$ ${produto.precoAntigo}`
    precoAntigoEl.style.display = "inline"
  } else {
    precoAntigoEl.style.display = "none"
  }

  document.getElementById("modal-produto").classList.add("ativo")
  document.body.style.overflow = "hidden"
}

function fecharModal(event) {
  if (event.target.id === "modal-produto") {
    fecharModalProduto()
  }
}

function fecharModalProduto() {
  document.getElementById("modal-produto").classList.remove("ativo")
  document.body.style.overflow = ""
}

function aumentarQtd() {
  quantidadeAtual++
  document.getElementById("modal-qtd").textContent = quantidadeAtual
}

function diminuirQtd() {
  if (quantidadeAtual > 1) {
    quantidadeAtual--
    document.getElementById("modal-qtd").textContent = quantidadeAtual
  }
}

// Carrinho
function adicionarAoCarrinho() {
  const itemExistente = carrinho.find(item => item.nome === produtoAtual.nome)

  if (itemExistente) {
    itemExistente.quantidade += quantidadeAtual
  } else {
    carrinho.push({
      ...produtoAtual,
      quantidade: quantidadeAtual
    })
  }

  atualizarContadorCarrinho()
  fecharModalProduto()
  
  // Feedback visual
  const btn = document.querySelector(".btn-carrinho")
  btn.style.transform = "scale(1.3)"
  setTimeout(() => btn.style.transform = "", 300)
}

function atualizarContadorCarrinho() {
  const total = carrinho.reduce((acc, item) => acc + item.quantidade, 0)
  document.getElementById("contador-carrinho").textContent = total
}

function abrirCarrinho() {
  renderizarCarrinho()
  document.getElementById("modal-carrinho").classList.add("ativo")
  document.body.style.overflow = "hidden"
}

function fecharCarrinho(event) {
  if (event.target.id === "modal-carrinho") {
    fecharCarrinhoModal()
  }
}

function fecharCarrinhoModal() {
  document.getElementById("modal-carrinho").classList.remove("ativo")
  document.body.style.overflow = ""
}

function renderizarCarrinho() {
  const container = document.getElementById("carrinho-itens")
  const vazio = document.getElementById("carrinho-vazio")
  const footer = document.getElementById("carrinho-footer")

  container.innerHTML = ""

  if (carrinho.length === 0) {
    container.classList.remove("tem-itens")
    footer.classList.remove("tem-itens")
    vazio.style.display = "block"
    return
  }

  container.classList.add("tem-itens")
  footer.classList.add("tem-itens")
  vazio.style.display = "none"

  carrinho.forEach((item, index) => {
    const div = document.createElement("div")
    div.className = "carrinho-item"
    div.innerHTML = `
      <img src="${item.imagem}" alt="${item.nome}">
      <div class="carrinho-item-info">
        <h4>${item.nome}</h4>
        <p>${item.categoria}</p>
        <div class="carrinho-item-qtd">
          <button onclick="alterarQtdCarrinho(${index}, -1)">
            <i class="fa-solid fa-minus"></i>
          </button>
          <span>${item.quantidade}</span>
          <button onclick="alterarQtdCarrinho(${index}, 1)">
            <i class="fa-solid fa-plus"></i>
          </button>
        </div>
      </div>
      <span class="carrinho-item-preco">R$ ${(item.preco * item.quantidade).toFixed(2)}</span>
      <button class="btn-remover-item" onclick="removerDoCarrinho(${index})">
        <i class="fa-solid fa-trash"></i>
      </button>
    `
    container.appendChild(div)
  })

  const total = carrinho.reduce((acc, item) => acc + (item.preco * item.quantidade), 0)
  document.getElementById("carrinho-total-valor").textContent = `R$ ${total.toFixed(2)}`
}

function alterarQtdCarrinho(index, delta) {
  carrinho[index].quantidade += delta
  if (carrinho[index].quantidade <= 0) {
    carrinho.splice(index, 1)
  }
  atualizarContadorCarrinho()
  renderizarCarrinho()
}

function removerDoCarrinho(index) {
  carrinho.splice(index, 1)
  atualizarContadorCarrinho()
  renderizarCarrinho()
}

function finalizarPedido() {
  if (carrinho.length === 0) return

  const pagamento = document.querySelector('input[name="pagamento"]:checked').value
  const pagamentoTexto = {
    pix: "PIX",
    cartao: "Cartao de Credito/Debito",
    dinheiro: "Dinheiro"
  }

  let mensagem = "Ola! Gostaria de fazer um pedido:\n\n"
  
  carrinho.forEach(item => {
    mensagem += `• ${item.nome} (x${item.quantidade}) - R$ ${(item.preco * item.quantidade).toFixed(2)}\n`
  })

  const total = carrinho.reduce((acc, item) => acc + (item.preco * item.quantidade), 0)
  mensagem += `\n*Total: R$ ${total.toFixed(2)}*`
  mensagem += `\n*Forma de pagamento: ${pagamentoTexto[pagamento]}*`

  const numero = "5534997064095"
  const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`
  
  window.open(url, "_blank")
}

// Iniciar
carregarProdutos()