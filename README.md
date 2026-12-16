# Gear Finder

A small shop page that loads products from a live API. Visitors can browse, search, filter, sort and page through the catalogue, and staff can add new products through a form.

Built for **Session 7 · GDG on Campus CIC** (Front-End track) using only plain HTML, CSS and JavaScript. No libraries and no frameworks.

## Features

- **Live data:** products and categories are fetched from the [DummyJSON](https://dummyjson.com/docs/products) API.
- **Search:** find products by keyword. An empty search shows everything.
- **Filter by category:** the category menu is filled from the server.
- **Sort:** price low to high, price high to low, or best rated.
- **Show more:** loads the next 8 products and adds them below the ones already on screen.
- **Add a product:** validates the form, sends a `POST` with a JSON body, and shows the new item in an "Added by you" list.
- **Four request states:** loading (with spinner), success, empty and error, with a **Try again** button.
- **Latest request wins:** if a new request starts while an older one is loading, the old answer is ignored.
- **Responsive layout:** two columns on desktop, a single column with two cards per row on a phone.

## Project structure

```
gear-finder/
├── index.html   # page structure (given)
├── style.css    # design (given)
└── script.js    # all the behaviour (written by me)
```

## How to run

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd gear-finder
   ```
2. Open `index.html` in your browser, or use the **Live Server** extension in VS Code.
3. An internet connection is needed because the products come from the API.

## API endpoints used

Base URL: `https://dummyjson.com`

| Purpose | Method and path |
|---|---|
| Category list | `GET /products/categories` |
| All products | `GET /products` |
| Search | `GET /products/search?q=phone` |
| One category | `GET /products/category/laptops` |
| Add a product | `POST /products/add` |

List requests use the query parameters `limit`, `skip`, `select`, `sortBy` and `order`.

> The add endpoint is a practice server: it replies as if the product was saved (with a new `id`), but it stores nothing.

## What I practised

- `fetch`, `async` / `await` and `try` / `catch`
- Checking `response.ok`, because `fetch` does not throw on a 404 or 500
- Query parameters for paging, searching and sorting
- Sending a `POST` request with a JSON body and a `Content-Type` header
- Handling loading, success, empty and error states
- Building the page with `createElement` and `textContent` (never `innerHTML` with data)
- Using one helper function for every request

## How the code is organised

| Part of `script.js` | Job |
|---|---|
| `requestJson()` | One helper that sends every request and checks `response.ok` |
| `getReason()` | Turns an error into a message for the user |
| `loadCategories()` | Fills both category menus |
| `createCard()` | Builds one product card |
| `buildPath()` | Builds the URL from the current search, category, sort and page |
| `loadProducts()` | Loads products and handles the four states |
| `handleSearch()`, `handleCategoryChange()`, `handleSortChange()`, `handleShowMore()`, `handleRetry()` | Event handlers for the controls |
| `handleAdd()` | Validates and sends the new product |

## Testing checklist

- [ ] Page opens with a spinner, then 8 cards and "Showing 8 of 194 products"
- [ ] Both category menus are filled
- [ ] Search `phone` returns matching cards and resets the category menu
- [ ] Search `zzzqq` shows "No products match “zzzqq”."
- [ ] Category **Laptops** shows 5 cards and clears the search box
- [ ] Sorting keeps the current category or search
- [ ] **Show more** adds 8 cards and hides itself when everything is shown
- [ ] Offline (Network tab) shows "Check your internet connection." and **Try again** recovers
- [ ] Empty add form shows a validation message and sends nothing
- [ ] Adding "Desk lamp" shows a confirmation, a `201` POST in the Network tab, and a cleared form
- [ ] `<b>hi</b>` as a product name appears as plain text
- [ ] No unexpected red errors in the Console
