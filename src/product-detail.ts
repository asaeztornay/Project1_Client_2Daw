import { AuthService } from "./classes/auth.service";
import { ProductsService } from "./classes/products.service.js";
import type { Product } from "./interfaces/product.js";
import { ErrorMessage } from "./classes/errorMessage.service.js";
import type { Coordinates } from "./interfaces/coordinates.js";
import { MapService } from "./classes/map-service.js";
import { UserService } from "./classes/user.service.js";
import { RatingsService } from "./classes/rating.service.js";
import type { RatingInsert } from "./interfaces/rating.js";
import type { User } from "./interfaces/user.js";

const authService = new AuthService();
const errorMessage = new ErrorMessage();
const userService = new UserService();
const ratingService = new RatingsService();
let producto: Product;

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

logoutNode.addEventListener("click", async () => {
  await authService.logout();
});
// ------------------------------------------------------------------------------------------

// ---------------- VARIABLES ----------------
// ------------------------------------------------------------------------------------------

const productsService = new ProductsService();
const urlParams = new URLSearchParams(location.search);
const idProduct = urlParams.get("id");
const userId = await userService.getProfileId();

const img = document.getElementById("mainPhoto") as HTMLImageElement;
const category = document.getElementById("category") as HTMLSpanElement;
const status = document.getElementById("status") as HTMLSpanElement;
const bookmarkBtn = document.getElementById("bookmarkBtn") as HTMLButtonElement;
const title = document.getElementById("title") as HTMLHeadElement;
const price = document.getElementById("price") as HTMLHeadElement;
const description = document.getElementById(
  "description"
) as HTMLParagraphElement;
const buyProduct = document.getElementById("buyProduct") as HTMLButtonElement;
const deleteProduct = document.getElementById(
  "deleteProduct"
) as HTMLButtonElement;
const ownerPhoto = document.getElementById("ownerPhoto") as HTMLImageElement;
const ownerEmail = document.getElementById("ownerEmail") as HTMLElement;
const ownerName = document.getElementById("ownerName") as HTMLDivElement;
const ownerMap = document.getElementById("map") as HTMLDivElement;
const transactionCard = document.getElementById(
  "transactionCard"
) as HTMLDivElement;
const pendingRatingCard = document.getElementById(
  "pendingRatingCard"
) as HTMLDivElement;
const btnRateTransaction = document.getElementById(
  "btnRateTransaction"
) as HTMLButtonElement;
const ratingFormContainer = document.getElementById(
  "ratingFormContainer"
) as HTMLDivElement;
const btnSubmitRating = document.getElementById(
  "btnSubmitRating"
) as HTMLButtonElement;
const ratingComment = document.getElementById(
  "ratingComment"
) as HTMLTextAreaElement;
const ratingTemplate = document.getElementById(
  "ratingTemplate"
) as HTMLTemplateElement;
const ratingsRow = document.getElementById("ratingsRow") as HTMLTemplateElement;

const datePublished = document.getElementById(
  "datePublished"
) as HTMLSpanElement;
const numVisits = document.getElementById("numVisits") as HTMLSpanElement;
const distance = document.getElementById("distance") as HTMLSpanElement;

const aName = document.createElement("a");
const aAvatar = document.createElement("a");

aName.classList.add("text-decoration-none");
aAvatar.classList.add("text-decoration-none");
ownerName.replaceWith(aName);
aName.append(ownerName);
ownerPhoto.replaceWith(aAvatar);
aAvatar.append(ownerPhoto);

let eventBuy = false;
let eventBookmark = false;
let eventDelete = false;
let mapaCreated = false;

// ------------------------------------------------------------------------------------------

function revisaBookmark(b: boolean): void {
  if (b) {
    bookmarkBtn.classList.add("active");
  } else {
    bookmarkBtn.classList.remove("active");
  }
}

async function eventoBuy(p: Product): Promise<void> {
  if (confirm(`¿Seguro que deseas comprar "${p.title}"?`)) {
    try {
      await productsService.buyProduct(p.id.toString());
      alert(`El producto "${p.title}" ha sido Comprado`);
      peticionServer();
    } catch (error) {
      errorMessage.show(error, "No se pudo completar la compra.");
    }
  }
}

function createRatingCard(
  role: string,
  user: User,
  score: number,
  comment: string
): HTMLDivElement {
  const card = (ratingTemplate.content.cloneNode(true) as DocumentFragment)
    .firstElementChild as HTMLDivElement;

  (card.querySelector(".rating-photo") as HTMLImageElement).src = user.photo;
  card.querySelector(".rating-name")?.replaceChildren(`${role}: ${user.name}`);
  card.querySelector(".rating-email")?.replaceChildren(user.email);
  card.querySelector(".rating-score")?.replaceChildren(`${score}/5`);
  card.querySelector(".rating-comment")?.replaceChildren(`"${comment}"`);

  const stars = Array.from({ length: 5 }, (_, i) => {
    const icon = document.createElement("i");
    icon.className = i < score ? "bi bi-star-fill" : "bi bi-star";
    return icon;
  });
  card.querySelector(".rating-stars")?.replaceChildren(...stars);

  return card;
}

function showCoolUserRatings(p: Product): void {
  ratingsRow.querySelectorAll(".rating-card").forEach(card => card.remove());

  if (!p.rating || !p.soldTo) {
    return;
  }

  if (p.rating.sellerRating != null) {
    ratingsRow.prepend(
      createRatingCard(
        "Seller",
        p.owner,
        p.rating.sellerRating,
        p.rating.sellerComment ?? ""
      )
    );
  }
  if (p.rating.buyerRating != null) {
    ratingsRow.prepend(
      createRatingCard(
        "Buyer",
        p.soldTo,
        p.rating.buyerRating,
        p.rating.buyerComment ?? ""
      )
    );
  }
}

btnRateTransaction.addEventListener("click", () => {
  ratingFormContainer.classList.remove("d-none");
  pendingRatingCard.classList.add("d-none");
});

btnSubmitRating.addEventListener("click", async e => {
  e.preventDefault();
  const checkedStar = document.querySelector<HTMLInputElement>(
    'input[name="ratingScore"]:checked'
  );
  if (checkedStar !== null && ratingComment.value !== "") {
    try {
      btnSubmitRating.disabled = true;
      const rating: RatingInsert = {
        rating: Number(checkedStar.value),
        comment: ratingComment.value,
        product: Number(producto.id),
      };
      await ratingService.post(rating);
      ratingFormContainer.classList.add("d-none");
      peticionServer();
    } catch (error) {
      errorMessage.show(error, "No se pudo completar la valoración.");
    }
  } else {
    alert("Please, select a rating and add a comment.");
  }
});

// ---------------- ASIGNACION PRODUCTO ----------------
// ------------------------------------------------------------------------------------------

function rellenar(p: Product): void {
  console.log(p);

  // Foto Principal
  img.src = p.mainPhoto;
  img.alt = p.title;

  // Icono Categoria
  category.replaceChildren(p.category.name);

  // Icono estado
  switch (p.status) {
    case 1:
    case 2:
    default:
      status.classList.add("d-none");
      transactionCard.classList.add("d-none");
      break;
    case 3:
      status.classList.remove("d-none");
      transactionCard.classList.remove("d-none");
      break;
  }

  // Icono Guardado
  revisaBookmark(p.bookmarked);

  if (!eventBookmark) {
    bookmarkBtn.addEventListener("click", () => {
      if (p.bookmarked) {
        productsService.removeBookmark(p.id.toString());
        p.bookmarked = false;
      } else {
        productsService.postBookmark(p.id.toString());
        p.bookmarked = true;
      }
      revisaBookmark(p.bookmarked);
    });
    eventBookmark = true;
  }

  // Titulo
  title.replaceChildren(p.title);

  // Precio
  const formattedPrice = Intl.NumberFormat("es-ES", {
    currency: "EUR",
    style: "currency",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(p.price);
  price.replaceChildren(formattedPrice);

  // Descripcion
  description.replaceChildren(p.description);

  // Boton Comprar
  if (p.status === 1 && !p.mine) {
    buyProduct.classList.remove("d-none");
  } else {
    buyProduct.classList.add("d-none");
  }
  if (!eventBuy) {
    buyProduct.addEventListener("click", () => {
      eventoBuy(p);
    });
    eventBuy = true;
  }

  // Boton Eliminar
  if (p.mine) {
    deleteProduct.classList.remove("d-none");
  } else {
    deleteProduct.classList.add("d-none");
  }
  if (!eventDelete) {
    deleteProduct.addEventListener("click", () => {
      if (confirm("¿Seguro que deseas eliminar este producto del servidor?")) {
        productsService.delete(p.id);
        alert(`El producto "${p.title}" ha sido borrado`);
        location.href = "index.html";
      }
    });
    eventDelete = true;
  }
  aName.href = `profile.html?id=${p.owner.id}`;
  aAvatar.href = `profile.html?id=${p.owner.id}`;
  ownerPhoto.src = p.owner.photo;
  ownerEmail.replaceChildren(p.owner.email);
  ownerName.replaceChildren(p.owner.name);

  if (!mapaCreated) {
    const coordinates: Coordinates = {
      latitude: p.owner.lat,
      longitude: p.owner.lng,
    };
    const mapService = new MapService(coordinates, ownerMap.id);
    mapService.createMarker(coordinates);
    mapaCreated = true;
  }

  if (p.mine) {
    if (p.rating?.sellerRating === null) {
      pendingRatingCard.classList.remove("d-none");
    } else {
      pendingRatingCard.classList.add("d-none");
    }
  }

  if (Number(p.soldTo?.id) === userId) {
    if (p.rating?.buyerRating === null) {
      pendingRatingCard.classList.remove("d-none");
    } else {
      pendingRatingCard.classList.add("d-none");
    }
  }

  ratingFormContainer.classList.add("d-none");

  showCoolUserRatings(p);

  const formattedDate = new Date(p.datePublished).toLocaleString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  datePublished.replaceChildren(formattedDate);

  numVisits.replaceChildren(p.numVisits.toString());

  const formattedDistance = Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(p.distance);
  distance.replaceChildren(`${formattedDistance} km`);
}
// ------------------------------------------------------------------------------------------

// ---------------- PETICION SERVER ----------------
// ------------------------------------------------------------------------------------------
function peticionServer(): void {
  if (idProduct === null || idProduct == "" || isNaN(Number(idProduct))) {
    location.href = "index.html";
  } else {
    productsService
      .getProductId(idProduct)
      .then(respProducts => {
        producto = respProducts;
        rellenar(producto);
      })
      .catch(error => {
        errorMessage.show(error, "No se pudo completar la peticion.");
      });
  }
}

peticionServer();
// ------------------------------------------------------------------------------------------
