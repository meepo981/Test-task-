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

            console.log(products.length);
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


function Table(products) {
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

        for (const value of cells) {
            const td = document.createElement("td");
            td.textContent = value;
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


async function main() {
    try {
        const rawProducts = await loadResponse();
        const products = rawProducts.map(raw => new Product(raw));
        Table(products);
        renderSummary(products);

        console.log("Усього товарів:", products.length);
        console.log("Перший товар:", products[0]);
        console.log("Вартість залишку першого:", products[0].stockValue);
        console.log("Перший вимагає дозамовлення:", products[0].needsReorder());

        const toReorder = products.filter(p => p.needsReorder());
        console.log("Потрібно дозамовити:", toReorder.length);
    }
    catch (err) {
        console.error("Error in main:", err);
    }

}

main();


