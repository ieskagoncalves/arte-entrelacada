/* =========================================================
   CONFIGURAÇÃO DA LOJA
   ========================================================= */

// Número do WhatsApp com código do país e DDD (somente dígitos).
// Exemplo: 5562999999999
const WHATSAPP_NUMBER = "5562983000684";

// Chave usada para guardar a sacola no navegador.
const STORAGE_KEY = "arte-entrelacada:sacola";

// Produtos. Edite nome, descrição, preço e imagem.
// A descrição aceita <br> (conteúdo próprio, não digitado por visitantes).
const products = [
  {
    id: 1,
    name: "Luminária feita à mão",
    description:
      "Luminária artesanal<br><br>- Comprimento: 1,50 metros<br>- Mão francesa: não inclusa<br>- Lâmpada: não inclusa<br>- Material: algodão, fio 1,5 mm<br>- Cor: verificar disponibilidade",
    price: 100.0,
    image: "img/produtos/luminaria.jpeg"
  },
  {
    id: 2,
    name: "Suporte de Banana",
    description:
      "Suporte de bananas feito à mão em macramê.<br><br>- Comprimento: 48 cm<br>- Cor: verificar disponibilidade<br>- Material: algodão<br>- Espessura: 24 fios",
    price: 40.0,
    image: "img/produtos/suporte-de-banana.jpeg"
  },
  {
    id: 3,
    name: "Painel de Parede - Entrelaços",
    description:
      "Painel de parede com design de entrelaços.<br><br>- Largura: 59 cm<br>- Altura: 80 cm<br>- Cor: verificar disponibilidade<br>- Material: algodão<br>- Espessura: 24 fios",
    price: 320.0,
    image: "img/produtos/painel-2.jpeg"
  },
  {
    id: 4,
    name: "Cestaria em Macramê",
    description:
      "Cestaria em macramê feita à mão.<br><br>- Largura: 22 cm<br>- Altura: 31 cm<br>- Cor: verificar disponibilidade<br>- Material: algodão e cesta de palha<br>- Espessura: 24 fios",
    price: 68.0,
    image: "img/produtos/cestaria-macrame.jpeg"
  },
  {
    id: 5,
    name: "Painel Flor",
    description:
      "Painel de parede mostarda.<br><br>- Largura: 59 cm<br>- Altura: 80 cm<br>- Cor: verificar disponibilidade<br>- Material: algodão<br>- Espessura: 24 fios",
    price: 320.0,
    image: "img/produtos/painel-mostarda-flor.jpeg"
  }
];

const MAX_QUANTITY = 99;

/* =========================================================
   UTILITÁRIOS E ELEMENTOS
   ========================================================= */

const $ = id => document.getElementById(id);

const money = value =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const escapeHTML = text =>
  String(text).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));

const productGrid = $("productGrid");
const cartPanel = $("cartPanel");
const cartOverlay = $("cartOverlay");
const cartItemsEl = $("cartItems");
const openCartButton = $("openCart");
const closeCartButton = $("closeCart");
const menuToggle = $("menuToggle");
const navigation = $("navigation");

/* =========================================================
   ESTADO DA SACOLA (guarda só id e quantidade;
   nome e preço vêm sempre da lista de produtos)
   ========================================================= */

let cart = loadCart();
let lastFocused = null;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(saved)) return [];

    return saved
      .filter(
        item =>
          products.some(product => product.id === item.id) &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0
      )
      .map(item => ({
        id: item.id,
        quantity: Math.min(item.quantity, MAX_QUANTITY)
      }));
  } catch (error) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    /* Armazenamento indisponível: a sacola continua funcionando na sessão. */
  }
}

function getCartLines() {
  return cart.map(item => {
    const product = products.find(p => p.id === item.id);
    return { ...product, quantity: item.quantity };
  });
}

function getCartTotal() {
  return getCartLines().reduce(
    (sum, line) => sum + line.price * line.quantity,
    0
  );
}

/* =========================================================
   PRODUTOS
   ========================================================= */

function renderProducts() {
  productGrid.innerHTML = products
    .map(
      product => `
    <article class="product-card">
      <img
        class="product-photo"
        src="${escapeHTML(product.image)}"
        alt="${escapeHTML(product.name)}"
        loading="lazy"
      >

      <div class="product-info">
        <h3>${escapeHTML(product.name)}</h3>
        <p>${product.description}</p>

        <div class="product-bottom">
          <span class="price">${money(product.price)}</span>
          <button
            type="button"
            class="add-button"
            data-add="${product.id}"
            aria-label="Adicionar ${escapeHTML(product.name)} à sacola"
          >
            ADICIONAR À SACOLA
          </button>
        </div>
      </div>
    </article>
  `
    )
    .join("");
}

/* =========================================================
   SACOLA
   ========================================================= */

function addToCart(id) {
  if (!products.some(product => product.id === id)) return;

  const found = cart.find(item => item.id === id);

  if (found) {
    found.quantity = Math.min(found.quantity + 1, MAX_QUANTITY);
  } else {
    cart.push({ id, quantity: 1 });
  }

  renderCart();
  openCart();
}

function changeQuantity(id, delta) {
  const item = cart.find(entry => entry.id === id);
  if (!item) return;

  item.quantity = Math.min(item.quantity + delta, MAX_QUANTITY);

  if (item.quantity <= 0) {
    removeFromCart(id);
    return;
  }

  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  renderCart();
}

function renderCart() {
  const lines = getCartLines();
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);

  $("cartCount").textContent = count;
  $("cartTotal").textContent = money(getCartTotal());

  if (!lines.length) {
    cartItemsEl.innerHTML =
      '<p class="empty-cart">Sua sacola está vazia.</p>';
  } else {
    cartItemsEl.innerHTML = lines
      .map(
        line => `
      <div class="cart-item">
        <div>
          <h3>${escapeHTML(line.name)}</h3>
          <p>${money(line.price)} cada</p>

          <div class="qty">
            <button
              type="button"
              data-dec="${line.id}"
              aria-label="Diminuir quantidade de ${escapeHTML(line.name)}"
            >−</button>
            <span aria-label="Quantidade">${line.quantity}</span>
            <button
              type="button"
              data-inc="${line.id}"
              aria-label="Aumentar quantidade de ${escapeHTML(line.name)}"
            >+</button>
          </div>
        </div>

        <div class="cart-item-side">
          <strong>${money(line.price * line.quantity)}</strong>
          <button type="button" data-remove="${line.id}">Remover</button>
        </div>
      </div>
    `
      )
      .join("");
  }

  saveCart();
}

function isCartOpen() {
  return cartPanel.classList.contains("open");
}

function openCart() {
  if (isCartOpen()) return;

  lastFocused = document.activeElement;
  setMenu(false);

  cartPanel.classList.add("open");
  cartPanel.setAttribute("aria-hidden", "false");
  cartOverlay.hidden = false;
  document.body.style.overflow = "hidden";
  closeCartButton.focus();
}

function closeCart() {
  if (!isCartOpen()) return;

  cartPanel.classList.remove("open");
  cartPanel.setAttribute("aria-hidden", "true");
  cartOverlay.hidden = true;
  document.body.style.overflow = "";

  if (lastFocused && typeof lastFocused.focus === "function") {
    lastFocused.focus();
  }
}

/* =========================================================
   MENU PARA CELULAR
   ========================================================= */

function setMenu(open) {
  navigation.classList.toggle("show", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  menuToggle.textContent = open ? "✕" : "☰";
}

menuToggle.addEventListener("click", () => {
  setMenu(!navigation.classList.contains("show"));
});

navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => setMenu(false));
});

// Ao voltar para a tela grande, garante que o menu mobile fique resetado.
window
  .matchMedia("(min-width: 761px)")
  .addEventListener("change", event => {
    if (event.matches) setMenu(false);
  });

/* =========================================================
   EVENTOS
   ========================================================= */

productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});

cartItemsEl.addEventListener("click", event => {
  const inc = event.target.closest("[data-inc]");
  const dec = event.target.closest("[data-dec]");
  const remove = event.target.closest("[data-remove]");

  if (inc) changeQuantity(Number(inc.dataset.inc), 1);
  else if (dec) changeQuantity(Number(dec.dataset.dec), -1);
  else if (remove) removeFromCart(Number(remove.dataset.remove));
});

openCartButton.addEventListener("click", openCart);
closeCartButton.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeCart();
    setMenu(false);
  }
});

// Mantém o foco do teclado dentro da sacola enquanto ela está aberta.
cartPanel.addEventListener("keydown", event => {
  if (event.key !== "Tab") return;

  const focusable = [...cartPanel.querySelectorAll("button")].filter(
    button => !button.disabled
  );
  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

/* =========================================================
   WHATSAPP
   ========================================================= */

const isValidWhatsAppNumber = /^\d{10,15}$/.test(WHATSAPP_NUMBER);

function whatsappLink(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

// Botão "Fale pelo WhatsApp" da seção de contato
const contactLink = $("contactLink");

if (isValidWhatsAppNumber) {
  contactLink.href = whatsappLink(
    "Olá! Gostaria de saber mais sobre encomendas e cursos da Arte Entrelaçada."
  );
} else {
  contactLink.addEventListener("click", event => {
    event.preventDefault();
    alert("Configure o número do WhatsApp no arquivo script.js.");
  });
}

// Finalizar pedido
$("checkout").addEventListener("click", () => {
  if (!cart.length) {
    alert("Adicione um produto à sacola primeiro.");
    return;
  }

  if (!isValidWhatsAppNumber) {
    alert("Configure o número do WhatsApp no arquivo script.js.");
    return;
  }

  const lines = getCartLines().map(
    line =>
      `- ${line.name} (${line.quantity}x): ${money(line.price * line.quantity)}`
  );

  const message =
    `Olá! Gostaria de fazer um pedido na Arte Entrelaçada:\n\n` +
    `${lines.join("\n")}\n\nTotal: ${money(getCartTotal())}`;

  window.open(whatsappLink(message), "_blank", "noopener");
});

/* =========================================================
   INICIALIZAÇÃO
   ========================================================= */

$("year").textContent = new Date().getFullYear();

renderProducts();
renderCart();
