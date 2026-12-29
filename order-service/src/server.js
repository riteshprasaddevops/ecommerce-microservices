
const express = require("express");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5004;

const orders = [];

app.get("/health", (req, res) => {
    res.json({
        service: "Order Service",
        status: "healthy"
    });
});

// Create order
app.post("/orders", (req, res) => {
    const { userId, productId, quantity, price } = req.body;

    if (
        !userId ||
        !productId ||
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        typeof price !== "number" ||
        price <= 0
    ) {
        return res.status(400).json({
            message: "Invalid order details"
        });
    }

    const order = {
        id: orders.length + 1,
        userId,
        productId,
        quantity,
        totalAmount: price * quantity,
        status: "PENDING"
    };

    orders.push(order);

    res.status(201).json({
        message: "Order created successfully",
        order
    });
});

// Get all orders
app.get("/orders", (req, res) => {
    res.json(orders);
});

// Get order by ID
app.get("/orders/:id", (req, res) => {
    const order = orders.find(
        o => o.id === Number(req.params.id)
    );

    if (!order) {
        return res.status(404).json({
            message: "Order not found"
        });
    }

    res.json(order);
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Order Service running on port ${PORT}`);
});
