import { AuthService } from "./classes/auth.service";

const authService = new AuthService();

// --------------- CHECK LOGIN  ---------------
try {
    await authService.checkToken();
} catch {
    location.href = "login.html";
}

// ----------------- PARTE LOGOUT -----------------
const logoutNode = document.getElementById("logout") as HTMLLinkElement;

logoutNode.addEventListener("click", async () =>  {
    await authService.logout();
});