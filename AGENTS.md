# AGENTS.md

Guidelines for AI agents and contributors working on this project: a multi-page
TypeScript + Vite front end (marketplace-style app: login, register, product
list, product detail, add product, profile) that talks to a REST API at
`http://localhost:3000`.

Where the existing code is inconsistent, this file states the **preferred**
practice. Existing code that deviates is listed under
[Known inconsistencies](#known-inconsistencies). Do not copy those patterns into
new code.

---

## 1. Project layout

```
*.html                    One HTML page per screen (entry points, see vite.config.ts)
src/<page>.ts             Script for the matching page (index.html -> src/index.ts)
src/classes/              Services and helpers (one class per file)
src/interfaces/           Type-only declarations (interfaces and type aliases)
src/constants.ts          Shared constants (SERVER, ...)
src/style.css             Global styles (Bootstrap is the base)
public/                   Static assets copied as-is
dist/                     Build output (never edit)
```

- Every new HTML page must be added to `build.rollupOptions.input` in
  `vite.config.ts`, or `vite build` will not emit it.
- Each page loads exactly one module script: `<script type="module" src="src/<page>.ts">`.
- Pages are scripts, not classes. Put logic in `src/<page>.ts`. Put reusable
  logic (HTTP, API calls, map, geolocation, error display) in `src/classes/`.

## 2. Naming conventions

| Thing                  | Convention                         | Example                                    |
| ---------------------- | ---------------------------------- | ------------------------------------------ |
| Classes                | PascalCase                         | `ProductsService`, `ErrorMessage`          |
| Class files            | `<name>.service.ts` or `<name>.class.ts` | `products.service.ts`, `http.class.ts` |
| Page scripts           | same name as the HTML page         | `product-detail.ts`                        |
| Interfaces and types   | PascalCase, no `I` prefix          | `Product`, `ProductPost`, `LoginData`      |
| Functions and methods  | camelCase, verb first              | `getAll()`, `saveProfile()`                |
| Variables and fields   | camelCase                          | `productsService`, `btnLoad`               |
| Private class members  | `#` (ECMAScript private fields)    | `#http = new Http()`                       |
| Constants              | UPPER_SNAKE_CASE                   | `SERVER`                                   |
| DOM ids and HTML hooks | camelCase                          | `productsContainer`, `btnRateTransaction`  |

Rules going forward:

- **File names**: use kebab-case for new files (`error-message.service.ts`).
  Existing camelCase files (`errorMessage.service.ts`) stay as they are, because
  renaming them means updating every import.
- **Identifiers in English.** Some existing names are Spanish (`cargando`,
  `buscador`, `revisaBookmark`, `rellenar`, `peticionServer`). Do not add more.
  Keep user-facing text in the language already used on that page.
- **Comments**: use one language per file. Prefer short comments that explain
  *why*.
- Avoid names that shadow browser globals (`status`, `name`, `title`, `location`).
- Prefer `const`. Use `let` only when the value is reassigned.
- Use `===` and `!==`. Some code uses `==` or `!=`; do not copy it.

## 3. Imports and modules

- Use ES modules with relative paths. Use the `.js` extension on relative
  imports (`"./http.class.js"`, `"../interfaces/user.js"`). Some files omit it;
  do not copy that.
- Type-only imports use `import type { ... }`. The ESLint rule
  `consistent-type-imports` expects this. Keep type imports in their own
  statement (the codebase mostly does this).
- Top-level `await` is used in page scripts (`await authService.checkToken()`).
  This is allowed because the scripts are modules.
- `tsconfig.json` sets `verbatimModuleSyntax`, `noUnusedLocals` and
  `noUnusedParameters`. Remove unused imports and variables; do not disable the
  checks.

## 4. Interfaces (`src/interfaces/`)

- Model API data with `interface`. Use `type` only for unions and aliases
  (for example `type Status = 1 | 2 | 3;`).
- One file per domain: `user.ts`, `product.ts`, `rating.ts`, `category.ts`,
  `coordinates.ts`, `photo.ts`.
- Envelope types for API responses (`{ products: Product[] }`) belong in
  `responses.ts`. Do not declare them again in the domain files.
- Request bodies use an `XxxPost`, `XxxInsert` or `XxxEdit` name. Name them
  consistently, and pick one name per request shape (see
  [Known inconsistencies](#known-inconsistencies)).
- Extend or pick fields with `Omit`/`Pick` instead of copying fields.
- Never declare the same interface name twice in one file. TypeScript merges
  them silently.
- Interfaces describe shape only. Do not add logic or classes to this folder.

## 5. Services and the `Http` class

### 5.1 Structure

- One service per resource, in `src/classes/<resource>.service.ts`, exporting
  one class named `<Resource>Service` (for example `ProductsService`).
- Each service owns one private `Http` instance:

  ```ts
  export class ProductsService {
    #http = new Http();

    async getAll(): Promise<ProductsResponse> {
      return await this.#http.get<ProductsResponse>(`${SERVER}/products`);
    }
  }
  ```

- Build URLs from `SERVER` (from `constants.ts`). Do not hard-code hosts.
- Services return **domain values**: unwrap the envelope inside the service
  (`resp.product`, `resp.categories`) and return the inner type. Some services
  still return the whole envelope; prefer unwrapping in new code.
- Service methods are `async` and return a `Promise`. Do not catch errors
  inside a service. Let the page decide how to show them.

### 5.2 `Http` and generics

`Http` (`src/classes/http.class.ts`) wraps `fetch` and adds the bearer token
from `localStorage` when one exists.

| Method                       | Use                                              |
| ---------------------------- | ------------------------------------------------ |
| `get<T>(url)`                | Read. `T` is the response type.                  |
| `post<T, U>(url, data)`      | Create with a JSON body. `T` response, `U` body. |
| `put<T, U>(url, data)`       | Update with a JSON body. `T` response, `U` body. |
| `delete<T>(url)`             | Delete with no body. `T` response type.          |
| `ajax<T>(method, url, ...)`  | Only when no helper fits (for example a `POST` or `PUT` with no body). |

Rules:

- Always pass the generic explicitly: `this.#http.get<UserResponse>(url)`. Do not
  rely on inference from the return type.
- Use `void` as `T` when the response has no body (`put<void, UserProfileEdit>`).
  `Http` returns `null` for `204 No Content`.
- Use the typed helpers, not `ajax`, unless the request has no body and the
  helpers do not fit.
- `Http` throws the parsed error body (`throw await resp.json()`). The server
  returns objects shaped like `{ message: string | string[] }`. Catch them as
  `unknown` and pass them to `ErrorMessage` (section 8).

## 6. DOM access

- Query elements once, at the top of the page script, in a `VARIABLES` section.
  Do not re-query inside event handlers.
- Cast the result to the exact element type:

  ```ts
  const form = document.getElementById("form-login") as HTMLFormElement;
  const btnLoad = document.getElementById("loadMore") as HTMLButtonElement;
  const emailTitle = document.querySelector("#email small") as HTMLElement;
  ```

  The generic form is also accepted: `document.querySelector<HTMLInputElement>("...")`.
- A cast does not check that the element exists. When an element is optional,
  type it as `HTMLElement | null` and check it, instead of using `?.` on
  elements that are always present.
- Build new DOM from `<template>` elements:

  ```ts
  const card = (cardTemplate.content.cloneNode(true) as DocumentFragment)
    .firstElementChild as HTMLDivElement;
  ```

- **Never use `innerHTML` with server data.** Use `textContent`, `append`,
  `replaceChildren` (also used to clear containers) and `setAttribute` or
  property assignment (`img.src = ...`). Do not build HTML strings from API data.
- Toggle visibility with the `d-none` Bootstrap class (`classList.add` /
  `classList.remove`), as the existing pages do.
- Format numbers and dates with `Intl.NumberFormat` and `toLocaleString` using
  the `"es-ES"` locale, as the existing pages do.

## 7. Event listeners

- **Register each listener once.** Attach it at the top level of the script, or
  once when the element is created. A listener attached inside a function that
  runs again (after a refresh or a reload) stacks up and fires several times.
- Elements created by a template (for example a product card) can get their own
  listeners when they are created, because they are new each time.
- Event handlers that call the API are `async`. Use `try/catch` inside them.
  Pass the handler directly to `addEventListener`:

  ```ts
  btnConfirmProfile.addEventListener("click", async e => {
    e.preventDefault();
    try {
      await userService.saveProfile(nameInput.value, emailInput.value);
    } catch (error) {
      errorMessage.show(error, "No se pudo completar el cambio al Usuario.");
    }
  });
  ```

- A listener registered once keeps the object it closed over. If a handler
  needs the latest server state after a refresh, read it from a module variable
  (for example `producto`) rather than a parameter captured on the first call.
  Mutating the captured object is only safe while the local copy matches the
  server, so update it only after the request succeeds.
- Avoid `eventX = false` flags to prevent double registration. Register the
  listener once at the top level instead.
- Form submissions call `e.preventDefault()` first. Use `form.reportValidity()`
  to check native validation before sending.

## 8. Error handling

Use the `ErrorMessage` class (`src/classes/errorMessage.service.ts`) for every
failure the user should see.

```ts
const errorMessage = new ErrorMessage();
// ...
try {
  await productsService.post(product);
  location.assign("index.html");
} catch (error) {
  errorMessage.show(error, "No se pudo crear el producto.");
}
```

- `show(error, fallback)` logs the error with `console.error`, then calls
  `alert` with the server message. The fallback message is used when the error
  has no `message`. Arrays of messages are joined with line breaks.
- Create one `ErrorMessage` per page, next to the services, at the top of the
  script.
- Each `catch` needs a fallback message in the user's language that names the
  action that failed.
- Do not write your own message parsing (as `register.ts` currently does).
  Reuse `ErrorMessage`.
- Background loads with no user action (for example the first product list) may
  use `console.error` only, but then also show a visible state (empty list,
  message), not a silent failure.
- Never leave an `await` that can fail outside a `try` block (for example
  `await userService.getProfileId()` at the top of `profile.ts`).
- Catch unknown errors as `unknown` and narrow them. Do not use `any`
  (see section 10).

### Login checks

Protected pages check the session at startup, before anything else runs:

```ts
try {
  await authService.checkToken();
} catch {
  location.href = "login.html";
}
```

Public pages (`login.html`, `register.html`) do the reverse and redirect to
`index.html` when the token is valid. Log out with `authService.logout()`.

## 9. Formatting (Prettier)

Settings are in `.prettierrc`:

- 2 spaces, semicolons, double quotes
- `trailingComma: "es5"`
- `arrowParens: "avoid"` (write `pos => ...`, not `(pos) => ...`)
- `bracketSpacing: true`

`.prettierignore` excludes `*.html`. The `format` script only covers
`src/**/*.ts`. Root-level `.ts` files (`vite.config.ts`, `eslint.config.ts`) are
not formatted by it.

Commands:

- `npm run format` runs `prettier --write` on `src/**/*.ts`. **It writes to
  files.** Its `--write` flag is fixed in the script, so adding `--check` to it
  does not stop the write.
- To check formatting without changing files, run:
  `npx prettier --check --parser typescript "src/**/*.ts"`
- `npm start` runs `prestart`, which runs `format` (writes) and then `test`.
  To start the dev server without reformatting, run `npx vite` directly
  (there is no `dev` script).

Before finishing a change, run the check command. Do not commit files that
Prettier would change.

## 10. Linting and type checks (ESLint, TypeScript)

- `npm test` runs `eslint src`. It is the only test script; the project has no
  unit tests. It must finish with no errors and no warnings.
- `eslint.config.ts` extends `@eslint/js` recommended and
  `typescript-eslint` recommended, and sets these rules for `src/**/*.ts`:

  | Rule                                           | Level  | What it means for you                                  |
  | ---------------------------------------------- | ------ | ------------------------------------------------------ |
  | `no-explicit-any`                              | error  | Never write `any`. Use `unknown` and narrow it.        |
  | `no-unsafe-*` (assignment, member, call, return, argument) | warn | Do not pass or return `any`-typed values. |
  | `consistent-type-imports`                      | warn   | Use `import type` for type-only imports.               |
  | `prefer-nullish-coalescing`                    | warn   | Use `??`, not `\|\|`, for defaults.                    |
  | `prefer-optional-chain`                        | warn   | Use `a?.b`, not `a && a.b`.                            |
  | `explicit-function-return-type`                | warn   | Give every function a return type.                     |
  | `no-empty-function`                            | warn   | Do not leave empty function bodies.                    |
  | `prefer-as-const`                              | warn   | Use `as const` for literal types.                      |
  | `require-await`                                | warn   | An `async` function must contain an `await`.           |
  | `no-misused-promises`                          | error  | Do not pass an async function where a plain callback is expected. Use a `try` inside the handler. |

- `tsconfig.json` does not enable `strict`. Write as if it were on: type every
  parameter and return value, and avoid implicit `any`.
- Run `npx tsc --noEmit` for type checking. `npm run build` runs `tsc` and
  then `vite build`.

### Checklist before finishing a change

1. `npx prettier --check --parser typescript "src/**/*.ts"` passes.
2. `npm test` passes with no warnings.
3. `npx tsc --noEmit` passes.
4. New HTML pages are listed in `vite.config.ts`.
5. You did not edit `dist/` or `node_modules/`.

## 11. Known inconsistencies

These are deviations found in the existing code. Fix them when you touch the
code, but do not change unrelated files just for this.

1. **Duplicate type declarations.** `Product` is declared twice in
   `interfaces/product.ts` and merged. `ProductsResponse`, `SingleProductResponse`
   and `CategoriesResponse` exist both in `responses.ts` and in their domain
   files. Keep one declaration and import it.
2. **Request type names.** `ProductPost` and `ProductInsert` describe the same
   body. `RatingInsert` is used for the request and `Rating` for the response.
   Pick one name per request shape.
3. **Service return values.** `ProductsService.getAll()` and `get()` return the
   full envelope, while `getProductId()` and `post()` unwrap it. Unwrap
   consistently (section 5.1).
4. **Parameter types for IDs.** `getProductId(id: string)` takes a string, but
   `delete(id: number)` takes a number. Use one type for IDs in a service.
5. **Error handling.** `register.ts` copies the logic of `ErrorMessage` inline.
   `login.ts` writes into a `<p>` element. `index.ts` only logs errors. Use
   `ErrorMessage` for user-facing failures.
6. **Unawaited bookmark requests.** In `product-detail.ts` (around line 241), the
   bookmark listener calls `postBookmark`/`removeBookmark` without `await` or
   `catch`, and flips `p.bookmarked` right away. If the request fails, the UI
   and the captured object say "bookmarked" while the server does not. Await the
   request, catch errors with `ErrorMessage`, and update the state only on
   success (section 7). The captured object is not replaced on refresh, so it
   does not go stale in normal use.
7. **Listener flags.** `product-detail.ts` uses `eventBuy`, `eventBookmark`,
   `eventDelete` and `mapaCreated` to avoid double registration. Register each
   listener once instead (section 7).
8. **Unchecked awaits.** `profile.ts` calls `userService.getProfileId()` outside
   its `try` block. Move awaited calls inside a `try` (section 8).
9. **Loose equality.** `profile.ts` and `http.class.ts` use `==` and `!=`. Use
   `===` and `!==`.
10. **Optional chaining on non-null elements.** `index.ts` uses `?.` on elements
    that always exist, and omits it on others (for example `btnLoad.addEventListener`).
    Treat elements the same way across a page (section 6).
11. **Import extensions.** Some files use `.js`, others have no extension. Use
    `.js` (section 3).
12. **Naming.** File names mix camelCase and kebab-case. Some identifiers are
    Spanish and some are English. Typos exist in comments (for example
    `FUCIONES`). Follow section 2 for new code.
13. **Unused constant.** `API_KEY` in `constants.ts` is never used. Remove it
    when you next edit `constants.ts`, or leave it if the API will need it.
