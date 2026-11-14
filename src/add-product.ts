import { CategoriesService } from "./classes/categories.service.js";
import { ProductsService } from "./classes/products.service.js";
import type { ProductPost } from "./interfaces/product.js";
import { AuthService } from "./classes/auth.service.js";

const authService = new AuthService();

// --------------- CHECK LOGIN  ---------------
// ------------------------------------------------------------------------------------------
try {
    await authService.checkToken();
} catch {
    location.href = "login.html";
}
// ------------------------------------------------------------------------------------------

// ----------------- PARTE LOGOUT -----------------
// ------------------------------------------------------------------------------------------
const logoutNode = document.getElementById("logout") as HTMLLinkElement;

logoutNode.addEventListener("click", async () =>  {
    await authService.logout();
});
// ------------------------------------------------------------------------------------------

// ---------------- VARIABLES ----------------
// ------------------------------------------------------------------------------------------
const newProductForm = document.getElementById("newProduct") as HTMLFormElement;
const imgPreview = document.getElementById("imgPreview") as HTMLImageElement;
const imageInput =  document.getElementById("image") as HTMLInputElement; 
const categorySelect = document.getElementById("category") as HTMLSelectElement;

const categoriesService = new CategoriesService();
const productsService = new ProductsService();
// ------------------------------------------------------------------------------------------

// ---------------- FUNCIONES ----------------
// ------------------------------------------------------------------------------------------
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
      });
    }
    imageInput.reportValidity();
  }
}

function getMessageError(error: unknown, message: string): void {
  const err = error as { message?: string | string[]};
    let messageError : string | undefined;
    if (Array.isArray(err.message)) {
      messageError = err.message.join("\n");
    } else {
      messageError = err.message?.toString();
    }
    console.error(error);
    alert(messageError ?? message);
}
// ------------------------------------------------------------------------------------------


async function sendForm(event: Event): Promise<void> {
  event.preventDefault();

  if (!newProductForm.reportValidity()) return;
  const formData = new FormData(newProductForm);

  const product: ProductPost = {
    title: formData.get("title")?.toString().trim() ?? "",
    description: formData.get("description")?.toString().trim() ?? "",
    mainPhoto: imgPreview.src,
    price: +(formData.get("price") ?? 0),
    category: Number(categorySelect?.value),
  };

  try {
    await productsService.post(product);
    location.assign("index.html");
  } catch (error) {
    getMessageError(error, "No se pudo crear el producto.");
  }
  
}

imageInput.addEventListener("change", loadImage);
newProductForm.addEventListener("submit", sendForm);

categoriesService.getAll().then((categories) =>
  categories.forEach((c) => {
    const option = document.createElement("option");
    option.value = "" + c.id;
    option.append(c.name);
    categorySelect.append(option);
  })
).catch((error) => {
    getMessageError(error, "No se pudo cargar las categorías.");
});

