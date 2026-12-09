"use strict";
// Initialization
async function fetchMenu() {
    try {
        const response = await fetch('/menu.json');
        if (!response.ok) {
            throw new Error(`HTTP Error status${response.status}`);
        }
        const arr = await response.json();
        return arr;
    }
    catch (error) {
        console.error(error);
        throw error;
    }
}
function renderList(itemList) {
    const catalog = document.getElementById("catalog");
    catalog?.replaceChildren();
    itemList.forEach((item) => {
        const article = document.createElement("article");
        article.classList.add("card");
        const category = document.createElement("p");
        category.textContent = item.category;
        category.classList.add("category");
        const name = document.createElement("p");
        name.textContent = item.name;
        name.classList.add("item-name");
        const price = document.createElement("p");
        price.textContent = `₹${item.price.toFixed(2)}`;
        price.classList.add("price");
        article.appendChild(category);
        article.appendChild(name);
        article.appendChild(price);
        catalog?.append(article);
    });
}
async function init() {
    try {
        const arr = await (fetchMenu());
        renderList(arr);
        const search = document.querySelector("#search");
        search?.addEventListener("input", () => {
            const newItemsList = arr.filter((item) => {
                return item.name.toLowerCase().includes(search.value.toLowerCase()) || item.category.toLowerCase().includes(search.value.toLowerCase());
            });
            renderList(newItemsList);
        });
    }
    catch (error) {
        console.error(error);
    }
}
init();
