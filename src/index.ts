import { canOpenPage } from "./session";
import { ProductsService } from "./classes/products.service";
import type { Product } from "./interfaces/product";

const container = document.querySelector<HTMLElement>("#productsContainer")!;
const template =
  document.querySelector<HTMLTemplateElement>("#productTemplate")!;
const filterInfo = document.querySelector<HTMLElement>("#filterInfo")!;

const form = document.querySelector<HTMLFormElement>("#searchForm")!;
const searchInput = document.querySelector<HTMLInputElement>("#search")!;
const order = document.querySelector<HTMLSelectElement>("#order")!;
const searchButton = form.querySelector<HTMLButtonElement>(
  'button[type="submit"]'
)!;
const loadMore = document.querySelector<HTMLButtonElement>("#loadMore")!;
const urlParams = new URLSearchParams(window.location.search);
const status = urlParams.get("status");
const user = urlParams.get("user");
const service = new ProductsService();

let page = 0;
let search = "";
let sort = "distance";
let totalPages = 0;

const priceFormat = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
});
const distanceFormat = new Intl.NumberFormat("es-ES", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const dateFormat = new Intl.DateTimeFormat("es-ES");

function showProduct(product: Product): void {
  const card = template.content.cloneNode(true) as DocumentFragment;
  const detailsUrl = `product-detail.html?id=${product.id}`;
  const sellerUrl = `profile.html?id=${product.owner.id}`;

  const image = card.querySelector<HTMLImageElement>(".card-img-top")!;
  image.src = product.mainPhoto;
  image.alt = product.title;
  card.querySelector<HTMLAnchorElement>(".product-img-link")!.href = detailsUrl;

  const title = card.querySelector<HTMLAnchorElement>(".card-title")!;
  title.textContent = product.title;
  title.href = detailsUrl;
  card.querySelector(".badge")!.textContent = product.category.name;
  card.querySelector(".fw-bold")!.textContent = priceFormat.format(
    product.price
  );
  card.querySelector(".card-text")!.textContent = product.description;

  const seller = card.querySelector<HTMLAnchorElement>(".name")!;
  seller.textContent = product.owner.name;
  seller.href = sellerUrl;
  const avatar = card.querySelector<HTMLImageElement>(".avatar img")!;
  avatar.src = product.owner.photo;
  avatar.alt = product.owner.name;
  card.querySelector<HTMLAnchorElement>(".avatar-link")!.href = sellerUrl;

  card.querySelector(".card-footer small.text-muted")!.textContent =
    dateFormat.format(new Date(product.datePublished));
  card.querySelector(".views")!.textContent = String(product.numVisits);
  card.querySelector(".distance")!.textContent = Number.isFinite(
    product.distance
  )
    ? `${distanceFormat.format(product.distance)} km`
    : "";

  const deleteButton = card.querySelector<HTMLButtonElement>(".delete")!;
  deleteButton.classList.toggle("d-none", !product.mine);
  if (product.mine) {
    deleteButton.addEventListener("click", async () => {
      if (
        searchButton.disabled ||
        !window.confirm(`Delete "${product.title}"?`)
      )
        return;
      deleteButton.disabled = true;
      searchButton.disabled = true;
      loadMore.disabled = true;
      try {
        await service.delete(product.id);
        await loadProducts(1);
      } catch {
        filterInfo.textContent = "no se pudo eliminar el producto. Por favor, inténtalo de nuevo.";
        deleteButton.disabled = false;
        searchButton.disabled = false;
        loadMore.disabled = false;
      }
    });
  }

  container.append(card);
}

async function loadProducts(requestedPage: number): Promise<void> {
  if (!localStorage.getItem("token")) {
    window.location.replace("login.html");
    return;
  }
  searchButton.disabled = true;
  loadMore.disabled = true;
  filterInfo.textContent = "Loading products…";
  try {
    const result = await service.getAll(
      requestedPage,
      search,
      sort,
      status,
      user
    );
    if (requestedPage === 1) container.replaceChildren();
    page = result.page;
    totalPages = result.total_pages;
    const { products } = result;
    products.forEach(showProduct);
    const scope = status ? `Status: ${status}. ` : "";
    const query = search ? `Search: "${search}". ` : "";
    filterInfo.textContent = `${scope}${query}Sorted by ${sort}. ${result.total_products} products found.`;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      (("statusCode" in error && error.statusCode === 401) ||
        ("status" in error && error.status === 401))
    ) {
      localStorage.removeItem("token");
      window.location.replace("login.html");
      return;
    }
    filterInfo.textContent = "Could not load products.";
  } finally {
    searchButton.disabled = false;
    loadMore.disabled = false;
    loadMore.classList.toggle("d-none", page >= totalPages);
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (searchButton.disabled) return;
  search = searchInput.value.trim();
  sort = order.value;
  page = 0;
  totalPages = 0;
  container.replaceChildren();
});

loadMore.addEventListener("click", () => {
  if (!loadMore.disabled && page < totalPages) void loadProducts(page + 1);
});
canOpenPage(true)
  .then(async allowed => {
    if (allowed) await loadProducts(1);
  })
  .catch(console.error);
