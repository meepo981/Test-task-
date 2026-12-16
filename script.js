const base_url = "https://services.odata.org/V4/Northwind/Northwind.svc/"

async function loadResponse() {
    const products = [];
    
    let curr_url = "https://services.odata.org/V4/Northwind/Northwind.svc/Products?$expand=Category,Supplier"

    while(curr_url){
        try
        {
            const response =  await fetch(curr_url);

            if(!response.ok)
            {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();

            if(data.value)
            {
                products.push(...data.value);
            }
            
            const nextLink = data['@odata.nextLink'];
            curr_url = nextLink ? base_url + nextLink : null;

            console.log(products.length);
        }

        catch (err)
        {
            console.error("Download error",err)
            throw err;
        }
    }
    return products;
}
loadResponse();




class Product {
    
    constructor(raw)
    {
        this.name = raw.ProductName;
        this.price = raw.UnitPrice;
        this.stock = raw.UnitsInStock;
        this.reorder = raw.ReorderLevel;
        this.discontinued = raw.Discontinued;
        this.categoryName = raw.Category?.CategoryName;
        this.supplierName = raw.Supplier?.CompanyName;
    }
        get stockValue()
        {
            return this.price * this.stock;
        }

        needsReorder()
        {
            if(this.discontinued === false && this.stock <= this.reorder)
            {
                return true;
            }
            else
            {
                return false;
            }
        }
    }

    const product = new Product(rawItem);
    product.stockValue
    product.needsReorder()
        


async function main() {
    try
    {
        const rawProducts = await loadResponse();
        const products = rawProducts.map(raw => new Product(raw));



    }
    catch
    {
        
    }
    
}