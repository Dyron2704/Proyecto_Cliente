import { AuthService } from "./classes/auth.service";
import { MyGeolocation } from "./classes/my-geolocation";
import { canOpenPage } from "./session";

async function setupForm(): Promise<void> {
  if (!(await canOpenPage(false))) return;

  const form = document.querySelector<HTMLFormElement>("#form-register")!;
  const nameInput = document.querySelector<HTMLInputElement>("#name")!;
  const email = document.querySelector<HTMLInputElement>("#email")!;
  const email2 = document.querySelector<HTMLInputElement>("#email2")!;
  const password = document.querySelector<HTMLInputElement>("#password")!;
  const alto = document.querySelector<HTMLInputElement>("#lat")!;
  const largo = document.querySelector<HTMLInputElement>("#lng")!;
  const foto = document.querySelector<HTMLInputElement>("#photo")!;
  const preview = document.querySelector<HTMLImageElement>("#imgPreview")!;
  const errorInfo = document.querySelector<HTMLParagraphElement>("#errorInfo")!;

  const submit = form.querySelector<HTMLButtonElement>(
    'button[type="submit"]'
  )!;

  const auth = new AuthService();

  function validateEmails(): void {
    email2.setCustomValidity(
      email.value === email2.value ? "" : "Emails must match."
    );
  }

  email.addEventListener("input", validateEmails);
  email2.addEventListener("input", validateEmails);

  const location = MyGeolocation.getLocation()
    .then(({ latitude, longitude }) => {
      alto.value = String(latitude);
      largo.value = String(longitude);
      return { lat: latitude, lng: longitude };
    })

    .catch(() => {
      alto.placeholder = "Location unavailable";
      largo.placeholder = "Location unavailable";
      return undefined;
    });

  let image: Promise<string | undefined> = Promise.resolve(undefined);

  foto.addEventListener("change", () => {
    preview.classList.add("d-none");
    preview.removeAttribute("src");
    foto.setCustomValidity("");

    const file = foto.files?.[0];

    if (!file) {
      image = Promise.resolve(undefined);
      return;
    }

    image = new Promise(resolve => {
      const reader = new FileReader();

      reader.addEventListener("load", () => {
        const result = reader.result as string;
        if (foto.files?.[0] === file) {
          preview.src = result;
          preview.classList.remove("d-none");
        }
        resolve(result);
      });

      reader.addEventListener("error", () => {
        if (foto.files?.[0] === file) {
          foto.setCustomValidity("Could not read this image.");
        }
        resolve(undefined);
      });
      reader.readAsDataURL(file);
    });
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    errorInfo.textContent = "";
    submit.disabled = true;

    try {
      const user = {
        name: nameInput.value,
        email: email.value,
        password: password.value,
      };

      const [coordinates, avatar] = await Promise.all([location, image]);
      if (!coordinates)
        throw new Error("Permite el acceso a la ubicación para poder registrarte");
      if (!avatar) throw new Error("No se ha seleccionado ninguna imagen");

      await auth.register({ ...user, ...coordinates, photo: avatar });
      window.location.href = "login.html";
    } catch (error) {
      if (error instanceof Error) {
        errorInfo.textContent = error.message;
      } else if (
        typeof error === "object" &&
        error !== null &&
        "message" in error
      ) {
        const mensaje = error.message;
        errorInfo.textContent = Array.isArray(mensaje)
          ? mensaje.join(" ")
          : String(mensaje);
      } else if (
        typeof error === "object" &&
        error !== null &&
        "error" in error &&
        typeof error.error === "string"
      ) {
        errorInfo.textContent = error.error;
      } else {
        errorInfo.textContent = "Could not register. Please try again.";
      }
      submit.disabled = false;
    }
  });
}

setupForm().catch(console.error);
