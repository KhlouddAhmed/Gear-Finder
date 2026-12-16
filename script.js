const BASE_URL = "https://dummyjson.com";

const PAGE_SIZE = 8;

const FIELDS = "title,price,thumbnail,category,rating,stock";


let searchForm = document.getElementById("search-form");
let queryInput = document.getElementById("query");
let categorySelect = document.getElementById("category");
let sortSelect = document.getElementById("sort");
let searchBtn = document.getElementById("search-btn");
let statusLine = document.getElementById("status");
let errorBox = document.getElementById("error-box");
let errorText = document.getElementById("error-text");
let retryBtn = document.getElementById("retry-btn");
let results = document.getElementById("results");
let moreBtn = document.getElementById("more-btn");

let addForm = document.getElementById("add-form");
let newTitle = document.getElementById("new-title");
let newPrice = document.getElementById("new-price");
let newCategory = document.getElementById("new-category");
let addBtn = document.getElementById("add-btn");
let addMessage = document.getElementById("add-message");
let addedList = document.getElementById("added-list");
let addedEmpty = document.getElementById("added-empty");


let currentQuery = "";        
let currentCategory = "";     
let currentSort = "";         
let totalProducts = 0;        
let requestCounter = 0;       // counts requests (so the latest one wins)
let lastWasShowMore = false;  // so "Try again" repeats the same thing


async function requestJson(path, options) { //one request func
    let response;

    try {
        response = await fetch(BASE_URL + path, options);
    } catch (error) {
        throw new Error("NETWORK");
    }

    if (response.ok === false) {     // fetch does not fail on 404 so we check response.ok
        throw new Error("STATUS:" + response.status);
    }

    let data = await response.json();
    return data;
}


function getReason(error) {  // turn error into msg
    if (error.message === "NETWORK") {
        return "Check your internet connection.";
    }
    if (error.message.indexOf("STATUS:") === 0) {
        return "Status code " + error.message.replace("STATUS:", "") + ".";
    }
    return "Unexpected response from the server.";
}


// ==== load categories ====
async function loadCategories() {
    try {
        let categories = await requestJson("/products/categories");

        for (let i = 0; i < categories.length; i++) {
            let option1 = document.createElement("option");    // option for search menu
            option1.value = categories[i].slug;
            option1.textContent = categories[i].name;
            categorySelect.appendChild(option1);

            let option2 = document.createElement("option");     // option for add form menu
            option2.value = categories[i].slug;
            option2.textContent = categories[i].name;
            newCategory.appendChild(option2);
        }
    } catch (error) {
        console.warn("Could not load categories: " + getReason(error)); //rest of page must work
    }
}


// ==== make one product card ====
function createCard(product) {
    let card = document.createElement("li");
    card.className = "card";

    let image = document.createElement("img");
    image.src = product.thumbnail;
    image.alt = product.title;

    let body = document.createElement("div");
    body.className = "card-body";

    let title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = product.title;

    let price = document.createElement("p");
    price.className = "price";
    price.textContent = "$" + Number(product.price).toFixed(2);

    let meta = document.createElement("p");
    meta.className = "meta";
    let categoryName = product.category.split("-").join(" ");
    meta.textContent = "★ " + Number(product.rating).toFixed(1) + " · " + categoryName;

    let stock = document.createElement("p");
    stock.className = "stock";
    if (product.stock < 10) {
        stock.classList.add("low");
        stock.textContent = "Only " + product.stock + " left";
    } else {
        stock.textContent = "In stock";
    }

    body.appendChild(title);
    body.appendChild(price);
    body.appendChild(meta);
    body.appendChild(stock);

    card.appendChild(image);
    card.appendChild(body);

    return card;
}


// ==== states helprs ====
function setStatus(text, stateName) {
    statusLine.textContent = text;
    statusLine.setAttribute("data-state", stateName);
}

function updateMoreButton() {
    let isLoading = statusLine.getAttribute("data-state") === "loading";
    let everythingShown = results.children.length >= totalProducts;

    if (isLoading || everythingShown) {
        moreBtn.hidden = true;
    } else {
        moreBtn.hidden = false;
    }
}


// ==== build the address we ask the server for ====
function buildPath(skip) {
    let path = "/products";
    let extra = "limit=" + PAGE_SIZE + "&skip=" + skip + "&select=" + FIELDS;

    if (currentQuery !== "") {
        path = "/products/search";
        extra = extra + "&q=" + encodeURIComponent(currentQuery);
    } else if (currentCategory !== "") {
        path = "/products/category/" + currentCategory;
    }

    if (currentSort !== "") {
        let parts = currentSort.split(":"); // "price:asc" -> ["price", "asc"]
        extra = extra + "&sortBy=" + parts[0] + "&order=" + parts[1];
    }

    return path + "?" + extra;
}


// ==== the main function that loads products ====
async function loadProducts(append) {
    // R8: give this request a number
    requestCounter = requestCounter + 1;
    let myNumber = requestCounter;

    lastWasShowMore = append;
    let queryAtStart = currentQuery;

    // if we are adding more, skip the cards we already have
    let skip = 0;
    if (append === true) {
        skip = results.children.length;
    }

    // R4: loading state
    errorBox.hidden = true;
    searchBtn.disabled = true;
    moreBtn.hidden = true;
    setStatus("Loading products…", "loading");
    if (append === false) {
        results.textContent = ""; // removes all the old cards
    }

    try {
        let data = await requestJson(buildPath(skip));

        // R8: if a newer request started, ignore this old answer
        if (myNumber !== requestCounter) {
            return;
        }

        totalProducts = data.total;

        for (let i = 0; i < data.products.length; i++) {
            results.appendChild(createCard(data.products[i]));
        }

        let shown = results.children.length;

        if (shown === 0) {
            // R6: empty state
            if (queryAtStart !== "") {
                setStatus("No products match “" + queryAtStart + "”.", "empty");
            } else {
                setStatus("No products in this category yet.", "empty");
            }
        } else {
            // R5: success state
            setStatus("Showing " + shown + " of " + totalProducts + " products", "success");
        }
    } catch (error) {
        // R8: ignore errors from old requests too
        if (myNumber !== requestCounter) {
            return;
        }

        // R7: error state
        setStatus("", "error");
        errorText.textContent = "Could not load products. " + getReason(error);
        errorBox.hidden = false;
    }

    searchBtn.disabled = false;
    updateMoreButton();
}


// ==== R9: search ====
function handleSearch(event) {
    event.preventDefault();
    currentQuery = queryInput.value.trim();
    currentCategory = "";
    categorySelect.value = "";
    loadProducts(false);
}

// ==== R10: category ====
function handleCategoryChange() {
    currentCategory = categorySelect.value;
    currentQuery = "";
    queryInput.value = "";
    loadProducts(false);
}

// ==== R11: sort ====
function handleSortChange() {
    currentSort = sortSelect.value;
    loadProducts(false);
}

// ==== R12: show more ====
function handleShowMore() {
    loadProducts(true);
}

// ==== R7: try again ====
function handleRetry() {
    loadProducts(lastWasShowMore);
}


// ==== R13 and R14: add a product ====
function showAddMessage(text, isError) {
    addMessage.textContent = text;
    if (isError === true) {
        addMessage.setAttribute("data-kind", "error");
    } else {
        addMessage.removeAttribute("data-kind");
    }
}

function createAddedItem(title, price, category, id) {
    let item = document.createElement("li");

    let tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = "Added by you";

    let heading = document.createElement("h3");
    heading.textContent = title;

    let details = document.createElement("p");
    details.textContent = "$" + price.toFixed(2) + " · " + category.split("-").join(" ");

    let serverId = document.createElement("p");
    serverId.textContent = "Server id: " + id;

    item.appendChild(tag);
    item.appendChild(heading);
    item.appendChild(details);
    item.appendChild(serverId);

    return item;
}

async function handleAdd(event) {
    event.preventDefault();

    let title = newTitle.value.trim();
    let priceText = newPrice.value.trim();
    let price = Number(priceText);
    let category = newCategory.value;

    // R13: check the form, show the first problem only
    if (title.length < 3) {
        showAddMessage("Give the product a name of at least 3 letters.", true);
        return;
    }
    if (priceText === "" || isNaN(price) || price <= 0) {
        showAddMessage("Enter a price above 0.", true);
        return;
    }
    if (category === "") {
        showAddMessage("Choose a category.", true);
        return;
    }

    // R14: send the product
    addBtn.disabled = true;
    addBtn.textContent = "Adding…";
    showAddMessage("", false);

    try {
        let data = await requestJson("/products/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: title, price: price, category: category })
        });

        // success: new item at the top of the list
        let item = createAddedItem(title, price, category, data.id);
        addedList.prepend(item);
        addedEmpty.hidden = true;
        showAddMessage("Added! The server gave it the id " + data.id + ".", false);
        addForm.reset();
    } catch (error) {
        // failure: keep what the user typed
        showAddMessage("Could not add the product. " + getReason(error), true);
    } finally {
        // the button always comes back
        addBtn.disabled = false;
        addBtn.textContent = "Add product";
    }
}


// ==== connect events ====
searchForm.addEventListener("submit", handleSearch);
categorySelect.addEventListener("change", handleCategoryChange);
sortSelect.addEventListener("change", handleSortChange);
moreBtn.addEventListener("click", handleShowMore);
retryBtn.addEventListener("click", handleRetry);
addForm.addEventListener("submit", handleAdd);

// ==== load page ====
loadCategories();
loadProducts(false);


/*
Part 5 - written questions

1. fetch() does not throw an error on a 404. What do you check instead, and why?
 -check response.ok   
 because "404 Not Found" mean the request succeeded
 and browser reached the server and the server sent back a valid HTTP response
 fetch() only throws an error when the request cannot complete at all


2. A friend writes let API_KEY = "sk_live_9f2..." in the script.js of a public website. What is wrong, and what should they do?
  -wrong practice
   anyone can open script.js and read the key, so it is not
   secret anymore. They should cancel that key and keep the secret on a server
   then let the page talk to their server 


3. What happens if you send a JSON POST and forget the Content-Type header?
  -server will not know the body is JSON bcs fetch sends it as plain text so it cannot read it
   the body arrives empty or the server answers
   with an error like 400 

*/