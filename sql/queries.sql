-- 1
SELECT ProductName, UnitPrice
FROM Products
WHERE Discontinued = 0
  AND UnitPrice > 20
ORDER BY UnitPrice DESC;

-- 2
SELECT p.ProductName, c.CategoryName
FROM Products p
JOIN Categories c ON p.CategoryID = c.CategoryID
WHERE c.CategoryName = 'Seafood';

-- 3
SELECT p.ProductName, c.CategoryName, s.CompanyName, s.Country
FROM Products p
JOIN Categories c ON p.CategoryID = c.CategoryID
JOIN Suppliers s ON p.SupplierID = s.SupplierID
WHERE p.Discontinued = 0
  AND p.UnitsInStock <= p.ReorderLevel;