import { canOpenPage } from "./session";
import { MapService } from "./classes/map-service";
import { RatingsService } from "./classes/ratings.service";
import { UserService } from "./classes/user.service";
import type { User } from "./interfaces/user";
import { ProductsService } from "./classes/products.service";
import type { Product } from "./interfaces/product";

const container = document.querySelector<HTMLElement>("#productContainer")!;
const card = container.querySelector<HTMLElement>("#productCard")!;

const service = new ProductsService();
const bookmark = card.querySelector<HTMLButtonElement>("#bookmarkBtn")!;

const mapaCard = document.querySelector("#map")?.closest(".card");
let vendedorMap: MapService | undefined;

function mostrarUbicacionVendedor(owner: User): void {
  const { lat: latitude, lng: longitude } = owner;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
  mapaCard?.classList.remove("d-none");

  if (!vendedorMap) {
    const coordinates = { latitude, longitude };
    vendedorMap = new MapService(coordinates, "map");
    vendedorMap.createMarker(coordinates);
  }
}

function setupBookmark(id: number, saved: boolean): void {
  const icon = document.createElement("i");
  icon.setAttribute("aria-hidden", "true");

  function updateButton(): void {
    bookmark.classList.toggle("active", saved);
    bookmark.setAttribute("aria-pressed", String(saved));
    bookmark.title = saved ? "quitado de favoritos" : "Guardado en favoritos";
    icon.className = saved ? "bi bi-bookmark-fill" : "bi bi-bookmark";
    bookmark.replaceChildren(icon, saved ? " Saved" : " Save");
  }

  updateButton();
  bookmark.onclick = async (): Promise<void> => {
    bookmark.disabled = true;
    try {
      if (saved) {
        await service.removeBookmark(id);
      } else {
        await service.addBookmark(id);
      }
      saved = !saved;
      updateButton();
    } catch {
      window.alert("No se pudo actualizar el estado de favoritos. Inténtalo de nuevo.");
    } finally {
      bookmark.disabled = false;
    }
  };
}

function setupActions(product: Product): void {
  const comprar = card.querySelector<HTMLButtonElement>("#buyProduct")!;
  const remove = card.querySelector<HTMLButtonElement>("#deleteProduct")!;
  comprar.classList.toggle("d-none", product.mine || product.status !== 1);
  remove.classList.toggle("d-none", !product.mine);

  comprar.onclick = async (): Promise<void> => {
    if (!window.confirm(`Buy "${product.title}"?`)) return;
    comprar.disabled = true;
    try {
      await service.buy(product.id);
      await loadProduct();
    } catch {
      window.alert("No se pudo comprar el producto. Por favor, inténtalo de nuevo.");
    } finally {
      comprar.disabled = false;
    }
  };

  remove.onclick = async (): Promise<void> => {
    if (!window.confirm(`Delete "${product.title}"?`)) return;
    remove.disabled = true;
    try {
      await service.delete(product.id);
      window.location.replace("index.html");
    } catch {
      window.alert("No se pudo eliminar el producto. Por favor, inténtalo de nuevo.");
      remove.disabled = false;
    }
  };
}

function addReview(user: User, score: number, comment: string): void {
  const template =
    document.querySelector<HTMLTemplateElement>("#ratingTemplate")!;
  const review = template.content.cloneNode(true) as DocumentFragment;
  const foto = review.querySelector<HTMLImageElement>(".rating-photo")!;
  foto.src = user.photo;
  foto.alt = user.name;
  review.querySelector(".rating-name")!.textContent = user.name;
  review.querySelector(".rating-email")!.textContent = user.email;
  review.querySelector(".rating-stars")!.textContent =
    "★".repeat(score) + "☆".repeat(5 - score);
  review.querySelector(".rating-score")!.textContent = `${score}/5`;
  review.querySelector(".rating-comment")!.textContent = comment;
  container.querySelector("#ratingsRow")!.prepend(review);
}

async function mostrarTransaccion(product: Product): Promise<void> {
  const transaction = container.querySelector<HTMLElement>("#transactionCard")!;
  transaction.classList.toggle("d-none", product.status !== 3);
  if (product.status !== 3) return;

  const { soldTo, owner, rating } = product;
  const row = transaction.querySelector("#ratingsRow")!;
  row.querySelectorAll(".rating-card").forEach(review => review.remove());
  if (rating?.sellerRating)
    addReview(owner, rating.sellerRating, rating.sellerComment ?? "");
  if (soldTo && rating?.buyerRating) {
    addReview(soldTo, rating.buyerRating, rating.buyerComment ?? "");
  }

  const fechaTransaccion = transaction.querySelector("#dateTransaction")!;
  fechaTransaccion.parentElement?.classList.toggle(
    "d-none",
    !rating?.dateTransaction
  );
  if (rating?.dateTransaction) {
    fechaTransaccion.textContent = new Date(
      rating.dateTransaction
    ).toLocaleString("es-ES");
  }

  const pending = transaction.querySelector<HTMLElement>("#pendingRatingCard")!;
  const formContainer = transaction.querySelector<HTMLElement>(
    "#ratingFormContainer"
  )!;
  const form = formContainer.querySelector<HTMLFormElement>("#ratingForm")!;
  const submit = form.querySelector<HTMLButtonElement>("#btnSubmitRating")!;
  pending.classList.add("d-none");
  formContainer.classList.add("d-none");

  const canReview = product.mine
    ? !rating?.sellerRating
    : Boolean(
        soldTo &&
        !rating?.buyerRating &&
        soldTo.id === (await new UserService().getProfile()).id
      );
  if (!canReview) return;

  pending.classList.remove("d-none");
  transaction.querySelector<HTMLButtonElement>("#btnRateTransaction")!.onclick =
    (): void => {
      pending.classList.add("d-none");
      formContainer.classList.remove("d-none");
    };
  form.querySelector<HTMLButtonElement>("#btnCancelRating")!.onclick =
    (): void => {
      form.reset();
      formContainer.classList.add("d-none");
      pending.classList.remove("d-none");
    };

  form.onsubmit = async (event): Promise<void> => {
    event.preventDefault();
    if (submit.disabled || !form.reportValidity()) return;
    const fields = new FormData(form);
    const score = Number(fields.get("ratingScore"));
    const comment = String(fields.get("ratingComment")).trim();
    if (comment.length < 5) {
      window.alert("el comentario debe tener al menos 5 caracteres.");
      return;
    }
    submit.disabled = true;
    try {
      await new RatingsService().post({
        product: product.id,
        rating: score,
        comment,
      });
      form.reset();
      await loadProduct();
    } catch {
      window.alert("No se pudo enviar la reseña. Por favor, inténtalo de nuevo.");
    } finally {
      submit.disabled = false;
    }
  };
}

function setText(id: string, value: string): void {
  card.querySelector(`#${id}`)!.textContent = value;
}

function setImage(id: string, src: string, alt: string): void {
  const image = card.querySelector<HTMLImageElement>(`#${id}`)!;
  image.src = src;
  image.alt = alt;
}

async function loadProduct(): Promise<void> {
  container.classList.add("d-none");
  mapaCard?.classList.add("d-none");

  try {
    const idParam = new URLSearchParams(window.location.search).get("id");
    if (idParam === null) {
      window.location.replace("index.html");
      return;
    }
    const id = Number(idParam);
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new Error("Invalid product ID.");
    }

    const product = await service.getById(id);
    const price = new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    });
    const date = new Intl.DateTimeFormat("es-ES", {
      dateStyle: "short",
      timeStyle: "short",
    });
    const distance = new Intl.NumberFormat("es-ES", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    setText("title", product.title);
    setText("category", product.category.name);
    setText("price", price.format(product.price));
    setText("description", product.description);
    setText("datePublished", date.format(new Date(product.datePublished)));
    setText("numVisits", String(product.numVisits));
    setText("ownerName", product.owner.name);
    const ownerUrl = `profile.html?id=${product.owner.id}`;
    card.querySelector<HTMLAnchorElement>("#ownerName")!.href = ownerUrl;
    card.querySelector<HTMLAnchorElement>("#ownerPhotoLink")!.href = ownerUrl;
    setText("ownerEmail", product.owner.email ?? "");
    setImage("mainPhoto", product.mainPhoto, product.title);
    setImage("ownerPhoto", product.owner.photo, product.owner.name);

    const distanceValue = card.querySelector("#distance")!;
    if (Number.isFinite(product.distance)) {
      distanceValue.textContent = distance.format(product.distance);
    } else {
      distanceValue.parentElement?.classList.add("d-none");
    }

    const status = card.querySelector("#status")!;
    status.textContent = { 1: "On sale", 2: "Reserved", 3: "Sold" }[
      product.status
    ];
    status.classList.remove("bg-success", "bg-secondary", "bg-danger");
    status.classList.add(
      { 1: "bg-success", 2: "bg-secondary", 3: "bg-danger" }[product.status]
    );

    await mostrarTransaccion(product);
    setupBookmark(product.id, product.bookmarked);
    setupActions(product);
    container.classList.remove("d-none");
    mostrarUbicacionVendedor(product.owner);
  } catch {
    const message = document.createElement("p");
    message.className = "mt-4 text-danger";
    message.textContent = "No se pudo cargar el producto.";
    container.before(message);
  }
}
canOpenPage(true)
  .then(async allowed => {
    if (allowed) await loadProduct();
  })
  .catch(console.error);
