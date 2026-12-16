const base_url = "https://services.odata.org/V4/Northwind/Northwind.svc/"

async function loadResponse() {
    const products = [];

    let curr_url = "https://services.odata.org/V4/Northwind/Northwind.svc/Products?$expand=Category,Supplier"

    while (curr_url) {
        try {
            const response = await fetch(curr_url);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();

            if (data.value) {
                products.push(...data.value);
            }

            const nextLink = data['@odata.nextLink'];
            curr_url = nextLink ? base_url + nextLink : null;
        }

        catch (err) {
            console.error("Download error", err)
            throw err;
        }
    }
    return products;
}



class Product {

    constructor(raw) {
        this.name = raw.ProductName;
        this.price = raw.UnitPrice;
        this.stock = raw.UnitsInStock;
        this.reorder = raw.ReorderLevel;
        this.discontinued = raw.Discontinued;
        this.categoryName = raw.Category?.CategoryName;
        this.supplierName = raw.Supplier?.CompanyName;
    }
    get stockValue() {
        return this.price * this.stock;
    }

    needsReorder() {
        if (this.discontinued === false && this.stock <= this.reorder) {
            return true;
        }
        else {
            return false;
        }
    }
}


function renderTable(products) {
    const tbody = document.getElementById("products-body");
    tbody.innerHTML = "";


    for (const product of products) {
        const row = document.createElement("tr");

        if (product.needsReorder()) {
            row.classList.add("reorder");
        }

        const cells = [
            product.name,
            product.categoryName,
            product.supplierName,
            product.price.toFixed(2),
            product.stock,
            product.needsReorder() ? "Потребує дозамовлення" : "В нормі"
        ];

        const labels = ["Назва", "Категорія", "Постачальник", "Ціна", "Залишок", "Статус"];

        for (const [i, value] of cells.entries()) {
            const td = document.createElement("td");
            td.textContent = value;
            td.dataset.label = labels[i];
            row.appendChild(td);
        }
        tbody.appendChild(row);
    }
}

function renderSummary(products) {
    const totalCount = products.length;
    const reorderCount = products.filter(p => p.needsReorder()).length;
    const totalValue = products.reduce((sum, p) => sum + p.stockValue, 0);

    document.getElementById("total-count").textContent = totalCount;
    document.getElementById("reorder-count").textContent = reorderCount;
    document.getElementById("stock-value").textContent = totalValue.toFixed(2);
}

let allProducts = [];

const categorySelect = document.getElementById("category-filter");
const searchInput = document.getElementById("search");
const sortSelect = document.getElementById("sort");

function fillCategories(products) {
    const names = [...new Set(products.map(p => p.categoryName))].sort();

    for (const name of names) {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        categorySelect.appendChild(option);
    }
}

function getVisibleProducts() {
    const category = categorySelect.value;
    const query = searchInput.value.trim().toLowerCase();
    const sort = sortSelect.value;

    const result = allProducts.filter(p =>
        (category === "" || p.categoryName === category) &&
        p.name.toLowerCase().includes(query)
    );

    if (sort) {
        const [field, direction] = sort.split("-");
        result.sort((a, b) =>
            direction === "asc" ? a[field] - b[field] : b[field] - a[field]
        );
    }

    return result;
}

function update() {
    const visible = getVisibleProducts();
    renderTable(visible);
    renderSummary(visible);

    if(visible.length === 0)
    {
        showEmpty("Нічого не знайдено");
    } 
    else 
    {
        clearStatus();
    }
}

categorySelect.addEventListener("change", update);
searchInput.addEventListener("input", update);
sortSelect.addEventListener("change", update);



const statusBox = document.getElementById("status");

function showEmpty(message)
{
    statusBox.className = "status no-results";
    statusBox.textContent = message;
}

function showLoading() {
    statusBox.className = "status loading";
    statusBox.textContent = "Завантаження даних…";
}

function showError(message) {
    statusBox.className = "status error";
    statusBox.textContent = message;
}

function clearStatus() {
    statusBox.className = "status";
    statusBox.textContent = "";
}



async function main() {
    showLoading();

    try {
        const rawProducts = await loadResponse();
        allProducts = rawProducts.map(raw => new Product(raw));

        fillCategories(allProducts);
        clearStatus();
        update();
    }
    catch (err) {
        console.error("Error in main:", err);
        showError("Не вдалося завантажити дані. Перевірте з'єднання з інтернетом і спробуйте оновити сторінку.");
    }
}

main();


