import { canOpenPage } from "./session";
import { CategoriesService } from "./classes/categories.service";
import { ProductsService } from "./classes/products.service";

const form = document.querySelector<HTMLFormElement>("#newProduct")!;
const title = form.elements.namedItem("title") as HTMLInputElement;
const description = form.elements.namedItem(
  "description"
) as HTMLTextAreaElement;
const price = form.elements.namedItem("price") as HTMLInputElement;
const category = form.querySelector<HTMLSelectElement>("#category")!;
const image = form.elements.namedItem("image") as HTMLInputElement;
const preview = form.querySelector<HTMLImageElement>("#imgPreview")!;
const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
const products = new ProductsService();

async function loadCategories(): Promise<void> {
  submit.disabled = true;
  try {
    const categories = await new CategoriesService().getAll();
    for (const item of categories) {
      category.add(new Option(item.name, String(item.id)));
    }
    submit.disabled = categories.length === 0;
  } catch {
    window.alert("no se pudieron cargar las categorías. Por favor, inténtalo de nuevo.");

  }
}
let foto: Promise<string | undefined> = Promise.resolve(undefined);

image.addEventListener("change", () => {
  preview.classList.add("d-none");
  preview.removeAttribute("src");
  image.setCustomValidity("");
  const file = image.files?.[0];
  if (!file?.type.startsWith("image/")) {
    foto = Promise.resolve(undefined);
    if (file) image.setCustomValidity("Elige un archivo de imagen.");
    return;
  }

  foto = new Promise(resolve => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      const result = reader.result as string;
      if (image.files?.[0] === file) {
        preview.src = result;
        preview.alt = file.name;
        preview.classList.remove("d-none");
      }
      resolve(result);
    });
    reader.addEventListener("error", () => resolve(undefined));
    reader.readAsDataURL(file);
  });
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (submit.disabled) return;
  submit.disabled = true;

  try {
    const data = {
      title: title.value,
      description: description.value,
      price: price.valueAsNumber,
      category: Number(category.value),
    };
    const mainPhoto = await foto;
    if (!mainPhoto) throw new Error("No se pudo leer la imagen seleccionada.");
    await products.add({ ...data, mainPhoto });
    window.location.href = "index.html";
  } catch (error) {
    const message =
      typeof error === "object" && error !== null && "message" in error
        ? error.message
        : undefined;
    window.alert(
      Array.isArray(message)
        ? message.join("\n")
        : typeof message === "string"
          ? message
          : "Could not create the product."
    );
    submit.disabled = false;
  }
});
canOpenPage(true)
  .then(async allowed => {
    if (allowed) await loadCategories();
  })
  .catch(console.error);
