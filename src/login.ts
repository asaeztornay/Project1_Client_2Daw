import type { LoginData } from "./interfaces/user";
import { AuthService } from "./classes/auth.service";
import type { Coordinates } from "./interfaces/coordinates";
import { MyGeolocation } from "./classes/my-geolocation";


const authService = new AuthService();
let lat: number | undefined;
let lng: number | undefined;

// --------------- CHECK LOGIN  ---------------
try {
    await authService.checkToken();
    location.href = "index.html";
} catch {
    // no está logueado: se queda en la página
}

const form = document.getElementById("form-login") as HTMLFormElement;

form.addEventListener("submit", async (e) =>  {
    e.preventDefault();
    const email = (document.getElementById("email") as HTMLInputElement).value;
    const password = (document.getElementById("password") as HTMLInputElement).value;
    const userLogin: LoginData = {email, password, lat, lng};
    loginAction(userLogin).catch(console.error);
});

// --------------- Localizacion  ---------------
try {
    const cord : Coordinates = await MyGeolocation.getLocation();
    lat = cord.latitude;
    lng = cord.longitude;
} catch (error) {
    console.error(error);
}  

async function loginAction(userLogin : LoginData): Promise<void> {
    try {
        await authService.login(userLogin);
        location.href = "index.html";
    } catch {
        const error = document.getElementById("errorInfo") as HTMLParagraphElement;
        error.textContent = "¡El proceso de identificación ha fallado!";
    }
}