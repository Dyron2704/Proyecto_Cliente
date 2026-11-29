import { AuthService } from "./classes/auth.service";

export async function canOpenPage(requiresLogin: boolean): Promise<boolean> {
  let sesionIniciada = false;
  if (localStorage.getItem("token")) {
    try {
      await new AuthService().checkToken();
      sesionIniciada = true;
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        (("statusCode" in error && error.statusCode === 401) ||
          ("status" in error && error.status === 401))
      ) {
        localStorage.removeItem("token");
      }
    }
  }

  if (sesionIniciada !== requiresLogin) {
    window.location.replace(requiresLogin ? "login.html" : "index.html");
    return false;
  }

  if (requiresLogin) {
    document.querySelector("#logout")?.addEventListener("click", event => {
      event.preventDefault();
      localStorage.removeItem("token");
      window.location.replace("login.html");
    });
  }

  return true;
}
