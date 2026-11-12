import type { RegisterData } from "./interfaces/user";
import { AuthService } from "./classes/auth.service";
import type { Coordinates } from "./interfaces/coordinates";
import { MyGeolocation } from "./classes/my-geolocation";

const form = document.getElementById("form-register") as HTMLFormElement;
const email = document.getElementById("email") as HTMLInputElement;
const email2 = document.getElementById("email2") as HTMLInputElement;
const imageInput =  document.getElementById("photo") as HTMLInputElement;
const imgPreview =  document.getElementById("imgPreview") as HTMLImageElement;  
const latNode = document.getElementById("lat") as HTMLInputElement;    
const lngNode = document.getElementById("lng") as HTMLInputElement;
let photoBase64 = "";
let lat : number | undefined;
let lng : number | undefined;

const authService = new AuthService();

// --------------- CHECK LOGIN  ---------------
try {
    await authService.checkToken();
    location.href = "index.html";
} catch {
    // no está logueado: se queda en la página
}

// --------------- Localizacion  ---------------
try {
    const cord : Coordinates = await MyGeolocation.getLocation();
    latNode.value = cord.latitude.toString();
    lngNode.value = cord.longitude.toString();
    lat = Number(latNode.value);
    lng = Number(lngNode.value);
} catch (error) {
    console.error(error);
}  

// --------------- VALIDACION EMAIL ----------------
function emailValidate() : void {
    if (email.value === email2.value){
        email2.setCustomValidity("");
    } else {
        email2.setCustomValidity("Los emails no coinciden");
    }
}

email.addEventListener("input", emailValidate);
email2.addEventListener("input", emailValidate);

// -------------- IMAGEN ------------------
function loadImage(event: Event): void {
  const file = (event.target as HTMLInputElement).files?.[0];
  imgPreview.src = "";
  imgPreview.classList.add("d-none");

  if (file) {
    
    if (!file.type.startsWith("image")) {
      imageInput.setCustomValidity(
        "File must be an image"
      );
    } else if (file.size > 200000) {
      imageInput.setCustomValidity(
        "You can't add an image larger than 200KB"
      );
    } else {
      imageInput.setCustomValidity("");

      const reader = new FileReader();
      reader.readAsDataURL(file);

      reader.addEventListener("load", () => {
        imgPreview.src = reader.result as string;
        imgPreview.classList.remove("d-none");
        photoBase64 = reader.result as string;
      });
    }
    imageInput.reportValidity();
  }
}

imageInput.addEventListener("change", loadImage);

form.addEventListener("submit", async (e) =>  {
    e.preventDefault();
    const name = (document.getElementById("name") as HTMLInputElement).value;
    const password = (document.getElementById("password") as HTMLInputElement).value;  
    const userRegister : RegisterData = {
      name, 
      email: email.value, 
      password, 
      lat, 
      lng, 
      photo: photoBase64
    }
    try {
      await authService.register(userRegister);
      location.href= "login.html";
    } catch (error) {
      const err = error as { message?: string | string[]};
      let messageError : string | undefined;
      if (Array.isArray(err.message)) {
        messageError = err.message.join("\n");
      } else {
        messageError = err.message?.toString();
      }
      console.error(error);
      alert(messageError ?? "No se pudo completar el registro.");
    }
});