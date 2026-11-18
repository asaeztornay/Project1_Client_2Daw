import { AuthService } from "./classes/auth.service.js";
import { RatingsService } from "./classes/rating.service.js";
import { ErrorMessage } from "./classes/errorMessage.service.js";
import type { ReceivedRating } from "./interfaces/rating.js";

const authService = new AuthService();
const ratingsService = new RatingsService();
const errorMessage = new ErrorMessage();

// --------------- CHECK LOGIN  ---------------
// ------------------------------------------------------------------------------------------
let loggedIn = true;
try {
  await authService.checkToken();
} catch {
  loggedIn = false;
  location.href = "login.html";
}
// ------------------------------------------------------------------------------------------

// ----------------- PARTE LOGOUT -----------------
// ------------------------------------------------------------------------------------------
const logoutNode = document.getElementById("logout") as HTMLLinkElement;

logoutNode.addEventListener("click", () => {
  authService.logout();
});
// ------------------------------------------------------------------------------------------

// ---------------- VARIABLES ----------------
// ------------------------------------------------------------------------------------------
const ratingTemplate = document.getElementById(
  "ratingTemplate"
) as HTMLTemplateElement;
const ratingsContainer = document.getElementById(
  "ratingsContainer"
) as HTMLDivElement;
const ratingsInfo = document.getElementById(
  "ratingsInfo"
) as HTMLParagraphElement;

const urlParams = new URLSearchParams(location.search);
const idParam = urlParams.get("id");
// Without a valid numeric id, the page shows the logged user's ratings.
const userId =
  idParam === null || idParam === "" || isNaN(Number(idParam))
    ? undefined
    : Number(idParam);
// ------------------------------------------------------------------------------------------

// ---------------- FUNCIONES ----------------
// ------------------------------------------------------------------------------------------
function createRatingCard(rating: ReceivedRating): HTMLDivElement {
  const card = (ratingTemplate.content.cloneNode(true) as DocumentFragment)
    .firstElementChild as HTMLDivElement;

  (card.querySelector(".rating-photo") as HTMLImageElement).src =
    rating.user.photo;
  (card.querySelector(".rating-user") as HTMLElement).replaceChildren(
    `From: ${rating.user.name}`
  );

  const productLink = card.querySelector(
    ".rating-product"
  ) as HTMLAnchorElement;
  productLink.href = `product-detail.html?id=${rating.product.id}`;
  productLink.replaceChildren(rating.product.title);

  const formattedPrice = Intl.NumberFormat("es-ES", {
    currency: "EUR",
    style: "currency",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rating.product.price);
  (card.querySelector(".rating-price") as HTMLElement).replaceChildren(
    formattedPrice
  );

  const stars = Array.from({ length: 5 }, (_, i) => {
    const icon = document.createElement("i");
    icon.className = i < rating.rating ? "bi bi-star-fill" : "bi bi-star";
    return icon;
  });
  (card.querySelector(".rating-stars") as HTMLElement).replaceChildren(
    ...stars
  );
  (card.querySelector(".rating-score") as HTMLElement).replaceChildren(
    `${rating.rating}/5`
  );

  (card.querySelector(".rating-comment") as HTMLElement).replaceChildren(
    `"${rating.comment}"`
  );

  return card;
}

async function loadRatings(): Promise<void> {
  try {
    const ratings = await ratingsService.getReceived(userId);
    ratingsContainer.replaceChildren(...ratings.map(createRatingCard));
    ratingsInfo.textContent =
      ratings.length === 0 ? "No ratings received yet." : "";
  } catch (error) {
    ratingsContainer.replaceChildren();
    ratingsInfo.textContent = "The ratings could not be loaded.";
    errorMessage.show(error, "The ratings could not be loaded.");
  }
}
// ------------------------------------------------------------------------------------------

// ---------------- CARGA INICIAL ----------------
// ------------------------------------------------------------------------------------------
if (loggedIn) {
  await loadRatings();
}
