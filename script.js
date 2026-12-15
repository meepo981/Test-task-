const product = [];


async function loadResponse() {
    try
    {
        const response =  await fetch("https://services.odata.org/V4/Northwind/Northwind.svc/Products?$expand=");
        const data = await response.json();
        console.log(data);
    }
    catch (err)

    {
        console.error("Download error",err)
    }

}

loadResponse();