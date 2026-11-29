import { AuthService } from "./classes/auth.service";
import { MyGeolocation } from "./classes/my-geolocation";
import { canOpenPage } from "./session";

async function setupForm(): Promise<void> {
  if (!(await canOpenPage(false))) return;
  const form = document.querySelector<HTMLFormElement>("#form-login")!;
  const email = form.elements.namedItem("email") as HTMLInputElement;
  const password = form.elements.namedItem("password") as HTMLInputElement;
  const submitButton = form.querySelector<HTMLButtonElement>(
    'button[type="submit"]'
  )!;
  const errorInfo = document.querySelector<HTMLParagraphElement>("#errorInfo")!;
  const auth = new AuthService();

  form.addEventListener("submit", async event => {
    event.preventDefault();
    errorInfo.textContent = "";
    submitButton.disabled = true;

    try {
      const userLogin = { email: email.value, password: password.value };
      const location = await MyGeolocation.getLocation().catch(() => undefined);
      await auth.login(
        location
          ? { ...userLogin, lat: location.latitude, lng: location.longitude }
          : userLogin
      );
      window.location.href = "index.html";
    } catch (error) {
      errorInfo.textContent =
        typeof error === "object" &&
        error !== null &&
        "error" in error &&
        typeof error.error === "string"
          ? error.error
          : "No se pudo iniciar sesión. Por favor, inténtalo de nuevo.";
      submitButton.disabled = false;
    }
  });
}

setupForm().catch(console.error);
