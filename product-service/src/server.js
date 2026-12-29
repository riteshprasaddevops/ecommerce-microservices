
const express = require("express");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5003;

const products = [
    { id: 1, name: "Laptop", price: 55000 },
    { id: 2, name: "Mobile", price: 25000 },
    { id: 3, name: "Headphones", price: 2000 }
];

app.get("/health", (req, res) => {
    res.json({
        service: "Product Service",
        status: "healthy"
    });
});

// Get all products
app.get("/products", (req, res) => {
    res.json(products);
});

// Get product by ID
app.get("/products/:id", (req, res) => {
    const product = products.find(
        p => p.id === Number(req.params.id)
    );

    if (!product) {
        return res.status(404).json({
            message: "Product not found"
        });
    }

    res.json(product);
});

// Add product
app.post("/products", (req, res) => {
    const { name, price } = req.body;

    if (!name || typeof price !== "number" || price <= 0) {
        return res.status(400).json({
            message: "Valid name and price are required"
        });
    }

    const product = {
        id: products.length + 1,
        name,
        price
    };

    products.push(product);

    res.status(201).json({
        message: "Product added successfully",
        product
    });
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Product Service running on port ${PORT}`);
});

// Service information
app.get("/info", (req, res) => {
    res.json({
        service: "Product Service",
        version: "1.0.0",
        environment: process.env.NODE_ENV || "development"
    });
});