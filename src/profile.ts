import { AuthService } from "./classes/auth.service";
import { UserService } from "./classes/user.service";
import type { User } from "./interfaces/user";
import { ErrorMessage } from "./classes/errorMessage.service.js";

const errorMessage = new ErrorMessage();
const authService = new AuthService();
const userService = new UserService();

// --------------- CHECK LOGIN  ---------------
try {
  await authService.checkToken();
} catch {
  location.href = "login.html";
}
// ------------------------------------------------------------------------------------------

// ----------------- PARTE LOGOUT -----------------
const logoutNode = document.getElementById("logout") as HTMLLinkElement;

logoutNode.addEventListener("click", async () => {
  await authService.logout();
});
// ------------------------------------------------------------------------------------------

// ---------------- VARIABLES ----------------
// ------------------------------------------------------------------------------------------
const img = document.getElementById("photo") as HTMLImageElement;
const photoInput = document.getElementById("photoInput") as HTMLInputElement;
const nameTitle = document.getElementById("name") as HTMLHeadingElement;
const emailTitle = document.querySelector("#email small") as HTMLElement;

const profileInfo = document.getElementById("profileInfo") as HTMLDivElement;
const profileForm = document.getElementById("profileForm") as HTMLDivElement;
const passwordForm = document.getElementById("passwordForm") as HTMLDivElement;

const btnEditProfile = document.getElementById(
  "editProfile"
) as HTMLButtonElement;
const btnEditPassword = document.getElementById(
  "editPassword"
) as HTMLButtonElement;
const btnEditPhoto = photoInput.parentElement as HTMLLabelElement;
const btnCancelProfile = document.getElementById(
  "cancelEditProfile"
) as HTMLButtonElement;
const btnCancelPassword = document.getElementById(
  "cancelEditPassword"
) as HTMLButtonElement;
const btnConfirmProfile = document.querySelector(
  "#profileForm .btn-primary"
) as HTMLButtonElement;
const btnConfirmPassword = document.querySelector(
  "#passwordForm .btn-primary"
) as HTMLButtonElement;

const emailInput = document.getElementById("emailForm") as HTMLInputElement;
const nameInput = document.getElementById("nameForm") as HTMLInputElement;
const passwordInput = document.getElementById("password") as HTMLInputElement;
const password2Input = document.getElementById("password2") as HTMLInputElement;

const linkSelling = document.getElementById("linkSelling") as HTMLAnchorElement;
const linkSold = document.getElementById("linkSold") as HTMLAnchorElement;
const linkBought = document.getElementById("linkBought") as HTMLAnchorElement;
const linkFavorites = document.getElementById(
  "linkFavorites"
) as HTMLAnchorElement;

const urlParams = new URLSearchParams(location.search);
const idUser = urlParams.get("id");
let idOrder: number;
let user: User;

// ------------------------------------------------------------------------------------------

// ---------------- EVENTOS ----------------
btnEditProfile.addEventListener("click", () => {
  profileInfo.classList.add("d-none");
  profileForm.classList.remove("d-none");
});

btnCancelProfile.addEventListener("click", () => {
  profileInfo.classList.remove("d-none");
  profileForm.classList.add("d-none");
});

btnConfirmProfile.addEventListener("click", async e => {
  e.preventDefault();
  try {
    await userService.saveProfile(nameInput.value, emailInput.value);
    alert("Se cambio la información del usuario");
    profileInfo.classList.remove("d-none");
    profileForm.classList.add("d-none");
    peticionServer();
  } catch (error) {
    errorMessage.show(error, "No se pudo completar el cambio al Usuario.");
  }
});

btnEditPassword.addEventListener("click", () => {
  profileInfo.classList.add("d-none");
  passwordForm.classList.remove("d-none");
});

btnCancelPassword.addEventListener("click", () => {
  profileInfo.classList.remove("d-none");
  passwordForm.classList.add("d-none");
});

btnConfirmPassword.addEventListener("click", async e => {
  e.preventDefault();

  if (passwordInput.value !== password2Input.value) {
    alert("NO HAS INTRODUCIDO LA MISMA CONTRASEÑA EN EL SEGUNDO INPUT");
  } else {
    try {
      await userService.savePassword(password2Input.value);
      alert("Se cambio la contraseña del usuario");
      profileInfo.classList.remove("d-none");
      passwordForm.classList.add("d-none");
    } catch (error) {
      errorMessage.show(error, "No se pudo completar el cambio al Usuario.");
    }
  }
});

photoInput.addEventListener("change", () => {
  if (photoInput.value === "") {
    alert("NO HAS INTRODUCIDO NINGUNA FOTO");
  } else {
    const file = photoInput.files?.[0];

    if (file) {
      if (!file.type.startsWith("image")) {
        alert("File must be an image");
      } else if (file.size > 200000) {
        alert("You can't add an image larger than 200KB");
      } else {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.addEventListener("load", async () => {
          const imgBase64 = reader.result as string;
          try {
            img.src = await userService.savePhoto(imgBase64);
            alert("Se cambio la Foto del usuario");
          } catch (error) {
            errorMessage.show(
              error,
              "No se pudo completar el cambio al Usuario."
            );
          }
        });
      }
    }
  }
});

// ------------------------------------------------------------------------------------------
// ---------------- FUCIONES ----------------

function rellenar(): void {
  img.src = user.photo;
  nameTitle.replaceChildren(user.name);
  emailTitle.replaceChildren(user.email);
  nameInput.value = user.name;
  emailInput.value = user.email;
  if (!user.me) {
    btnEditProfile.classList.add("d-none");
    btnEditPassword.classList.add("d-none");
    btnEditPhoto.classList.add("d-none");
  }

  linkBought.href = `index.html?user=${user.id}&status=bought`;
  linkFavorites.href = `index.html?user=${user.id}&status=bookmarks`;
  linkSelling.href = `index.html?user=${user.id}&status=selling`;
  linkSold.href = `index.html?user=${user.id}&status=sold`;
}

async function peticionServer(): Promise<void> {
  if (idUser === null || idUser == "" || isNaN(Number(idUser))) {
    idOrder = await userService.getProfileId();
  } else {
    idOrder = Number(idUser);
  }

  try {
    user = (await userService.getProfile(idOrder)).user;
    rellenar();
    console.log(user);
  } catch (error) {
    errorMessage.show(error, "No se pudo completa la peticion de Usuario.");
  }
}

peticionServer();
