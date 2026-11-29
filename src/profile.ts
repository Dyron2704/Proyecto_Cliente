import { canOpenPage } from "./session";
import { UserService } from "./classes/user.service";
import type { User } from "./interfaces/user";

const profile = document.querySelector<HTMLElement>("#profile")!;
const info = profile.querySelector<HTMLElement>("#profileInfo")!;
const name = info.querySelector<HTMLElement>("#name")!;
const email = info.querySelector<HTMLElement>("#email small")!;
const foto= profile.querySelector<HTMLImageElement>("#photo")!;
const fotoInput = profile.querySelector<HTMLInputElement>("#photoInput")!;
const editPerfil = info.querySelector<HTMLButtonElement>("#editProfile")!;
const editPass = info.querySelector<HTMLButtonElement>("#editPassword")!;
const DetallesForm =
  profile.querySelector<HTMLFormElement>("#profileForm form")!;
const passwordForm =
  profile.querySelector<HTMLFormElement>("#passwordForm form")!;
const nameInput = DetallesForm.elements.namedItem("name") as HTMLInputElement;
const emailInput = DetallesForm.elements.namedItem("email") as HTMLInputElement;
const password = passwordForm.elements.namedItem(
  "password"
) as HTMLInputElement;
const repeat = passwordForm.elements.namedItem("password2") as HTMLInputElement;

const service = new UserService();

function showForm(form?: HTMLFormElement): void {
  info.classList.toggle("d-none", Boolean(form));
  DetallesForm.parentElement?.classList.toggle("d-none", form !== DetallesForm);
  passwordForm.parentElement?.classList.toggle("d-none", form !== passwordForm);
}

function MostrarError(error: unknown, fallback: string): void {
  const message =
    typeof error === "object" && error !== null && "message" in error
      ? error.message
      : undefined;
  window.alert(
    Array.isArray(message)
      ? message.join("\n")
      : typeof message === "string"
        ? message
        : fallback
  );
}

function setupEditing(user: User): void {
  nameInput.required = true;
  emailInput.required = true;
  password.required = true;
  password.minLength = 8;
  password.maxLength = 100;
  repeat.required = true;
  fotoInput.accept = "image/*";

  editPerfil.addEventListener("click", () => {
    nameInput.value = user.name;
    emailInput.value = user.email;
    showForm(DetallesForm);
  });
  editPass.addEventListener("click", () => showForm(passwordForm));

  function validatePasswords(): void {
    repeat.setCustomValidity(
      password.value === repeat.value ? "" : "Las contraseñas no coinciden."
    );
  }

  password.addEventListener("input", validatePasswords);
  repeat.addEventListener("input", validatePasswords);

  DetallesForm
    .querySelector("#cancelarEditProfile")!
    .addEventListener("click", () => showForm());
  passwordForm
    .querySelector("#cancelarEditPassword")!
    .addEventListener("click", () => {
      passwordForm.reset();
      validatePasswords();
      showForm();
    });

  DetallesForm.addEventListener("submit", async event => {
    event.preventDefault();
    const submit = DetallesForm.querySelector<HTMLButtonElement>(
      'button[type="submit"]'
    )!;
    if (submit.disabled) return;
    submit.disabled = true;
    try {
      const data = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
      };
      await service.updateProfile(data);
      user.name = name.textContent = foto.alt = data.name;
      user.email = email.textContent = data.email;
      showForm();
      window.alert("Profile updated.");
    } catch (error) {
      MostrarError(error, "No se pudo actualizar el perfil");
    } finally {
      submit.disabled = false;
    }
  });

  passwordForm.addEventListener("submit", async event => {
    event.preventDefault();
    const submit = passwordForm.querySelector<HTMLButtonElement>(
      'button[type="submit"]'
    )!;
    if (submit.disabled) return;
    submit.disabled = true;
    try {
      await service.updatePassword({ password: password.value });
      passwordForm.reset();
      validatePasswords();
      showForm();
      window.alert("Password updated.");
    } catch (error) {
      MostrarError(error, "No se pudo actualizar la contraseña.");
    } finally {
      submit.disabled = false;
    }
  });

  fotoInput.addEventListener("change", () => {
    const file = fotoInput.files?.[0];
    fotoInput.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      window.alert("Elige un archivo de imagen válido");
      return;
    }
    fotoInput.disabled = true;

    const reader = new FileReader();
    reader.addEventListener("load", async () => {
      try {
        foto.src = await service.updatePhoto({
          photo: reader.result as string,
        });
        window.alert("Photo updated.");
      } catch (error) {
        MostrarError(error, "No se pudo actualizar la foto.");
      } finally {
        fotoInput.disabled = false;
      }
    });
    reader.addEventListener("error", () => {
      fotoInput.disabled = false;
      window.alert("No se pudo leer la imagen.");
    });
    reader.readAsDataURL(file);
  });
}

async function cargarUser(): Promise<void> {
  profile.classList.add("d-none");

  try {
    const idParam = new URLSearchParams(window.location.search).get("id");
    const id = idParam === null ? undefined : Number(idParam);
    if (id !== undefined && (!Number.isSafeInteger(id) || id <= 0)) {
      throw new Error("Invalid user ID.");
    }
    const user = await service.getProfile(id);
    name.textContent = user.name;
    email.textContent = user.email;
    foto.src = user.photo;
    foto.alt = user.name;
    nameInput.value = user.name;
    emailInput.value = user.email;

    for (const [selector, status] of [
      ["#linkSelling", "selling"],
      ["#linkSold", "sold"],
      ["#linkBought", "bought"],
    ]) {
      info.querySelector<HTMLAnchorElement>(selector)!.href =
        `index.html?user=${user.id}&status=${status}`;
    }

    const ratingsLink = document.createElement("a");
    ratingsLink.className = "btn btn-outline-secondary";
    ratingsLink.href = user.me ? "ratings.html" : `ratings.html?id=${user.id}`;
    ratingsLink.textContent = "Received reviews";
    info.querySelector("#userProductsLinks")!.append(ratingsLink);

    if (user.me) {
      setupEditing(user);
    } else {
      editPerfil.classList.add("d-none");
      editPass.classList.add("d-none");
      fotoInput.closest("label")?.classList.add("d-none");
      info.querySelector("#linkFavorites")?.classList.add("d-none");
    }
    profile.classList.remove("d-none");
  } catch {
    const error = document.createElement("p");
    error.className = "mt-4 text-danger";
    error.textContent = "El perfil no se pudo cargar";
    profile.before(error);
  }
}
canOpenPage(true)
  .then(async allowed => {
    if (allowed) await cargarUser();
  })
  .catch(console.error);
