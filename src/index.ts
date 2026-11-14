import { ProductsService } from "./classes/products.service.js";
import type { Product } from "./interfaces/product.js";
import type { ProductsResponse } from "./interfaces/responses.js";
import { AuthService } from "./classes/auth.service";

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
const productsService = new ProductsService();
const container = document.getElementById(
                          "productsContainer"
                        ) as HTMLDivElement;
const cardTemplate = document.getElementById(
                          "productTemplate"
                        ) as HTMLTemplateElement;
const btnLoad = document.getElementById("loadMore") as HTMLButtonElement;
const searchForm = document.getElementById("searchForm") as HTMLFormElement;
const textInfo = document.getElementById("filterInfo") as HTMLDivElement;
const urlParams = new URLSearchParams(location.search);
const status = urlParams.get("status");
const user = urlParams.get("user");

let search = (searchForm?.querySelector("#search") as HTMLInputElement).value;
let pagesTotal: number = 0;
let currentPage: number;
let requestPage: number = 1;
let cargando: boolean = true;
let buscador: boolean = true;
let order: string = "distance";
// ------------------------------------------------------------------------------------------

// ---------------- FUNCIONES ----------------
// ------------------------------------------------------------------------------------------
function addElement(product: Product): void {
  const card = (cardTemplate.content.cloneNode(true) as DocumentFragment)
    .firstElementChild as HTMLDivElement;

  const formattedPrice = Intl.NumberFormat("es-ES", {
    currency: "EUR",
    style: "currency",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(product.price);

  const formattedDate = new Date(product.datePublished).toLocaleString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const formattedDistance = Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(product.distance);

  card.querySelector(".card-img-top")?.setAttribute("src", product.mainPhoto);                              //imagen
  card.querySelector(".card-title")?.append(product.title);                                                 //titulo
  card.querySelector(".card-text")?.append(product.description);                                            //descripcion
  card.querySelector(".badge")?.append(product.category.name);                                              //categoria
  card.querySelector(".text-success")?.append(formattedPrice);                                              //precio
  card.querySelector(".product-img-link")?.setAttribute("href", `product-detail.html?id=${product.id}`);    //link img
  card.querySelector(".card-title")?.setAttribute("href", `product-detail.html?id=${product.id}`);          //link title
                                
  card.querySelector(".rounded-circle")?.setAttribute("src", product.owner.photo);                          //avatar img
  card.querySelector(".rounded-circle")?.setAttribute("href", `profile.html?id=${product.owner.id}`);       //link avatar
  card.querySelector(".name")?.append(product.owner.name);                                                  //name saler
  card.querySelector(".name")?.setAttribute("href", `profile.html?id=${product.owner.id}`);                 //link saler name
  card.querySelector(".card-footer small.text-muted")?.append(formattedDate);                               //date published

  card.querySelector(".views")?.append(product.numVisits.toString());                                       //num views
  card.querySelector(".distance")?.append(`${formattedDistance} km`);                                       //distance
  
  // ----------------- boton delete -----------------
  if (!product.mine) {
    card.querySelector(".delete")?.classList.add("d-none");
  }

  card.querySelector(".delete")?.addEventListener("click", async () => {
    await productsService.delete(product.id);
    card.remove();
  });
  container.append(card);
}

//------------ ELIMINAR VISTA BOTON ---------------------
function showLoad(): void {
  if (currentPage >= pagesTotal) {
    btnLoad?.classList.add("d-none");
  } else {
    btnLoad?.classList.remove("d-none");
  }
}

//------------ INFORMACION DE BUSQUEDA Y ORDEN ---------------------
function info(textFilter: string, textOrder: string): void {
  if (search === "") {
    textInfo.textContent = `Showing all products. ${textOrder}`;
  } else {
    textInfo.textContent = `${textFilter} ${textOrder}`;
  }
}

function addProducts(listReceived: Product[]): void {
  listReceived.forEach((p) => {
    addElement(p); 
  });
  cargando = false;
}

function replaceProducts(listReceived: Product[]): void {
  container.replaceChildren(); // Vaciamos el contenido
  addProducts(listReceived);
}

//FUNCION PEDIR PAGINA EN BUSQUEDA O LOAD MORE
function newPage(): void {
  const params = new URLSearchParams({ page: String(requestPage), search, sort: order });
  if (status) params.append("status", status);
  if (user) params.append("user", user);
  productsService.get(params).then((respProducts) => {
    currentPage = respProducts.page;
    pagesTotal = respProducts.total_pages;
    if (buscador === false){
      addProducts(respProducts.products);    
    } else {
      replaceProducts(respProducts.products);
      buscador = false;
    }
    showLoad();
  }).catch((error) => {
      cargando = false;
      console.error(error);
      buscador = false;
  });
}
// ------------------------------------------------------------------------------------------

//PRIMERA PETICION AL CARGAR PAGINA
newPage();

// ------------------------ BUSCADOR ----------------------- 
searchForm?.querySelector("button")?.addEventListener("click", (e) => {
  btnLoad?.classList.add("d-none");
  search = (searchForm?.querySelector("#search") as HTMLInputElement).value;
  order = (searchForm.querySelector("select") as HTMLSelectElement).value ;
  e.preventDefault();
  buscador = true;
  requestPage = 1;
  cargando = true;
  newPage();  
  info(`Filtered by "${search}".`, `Sorted by ${order}.`)
});

// ------------------------ LOAD PAGES -----------------------
btnLoad.addEventListener("click", () => {
  if (!cargando && currentPage < pagesTotal) {
    cargando = true;
    requestPage = currentPage + 1;
    newPage();
  }
});
