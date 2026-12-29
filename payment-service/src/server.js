
const express = require("express");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5005;

const payments = [];

app.get("/health", (req, res) => {
    res.json({
        service: "Payment Service",
        status: "healthy"
    });
});

// Simulate payment
app.post("/payments", (req, res) => {
    const { orderId, amount } = req.body;

    if (
        !orderId ||
        typeof amount !== "number" ||
        amount <= 0
    ) {
        return res.status(400).json({
            message: "Valid order ID and amount required"
        });
    }

    const payment = {
        id: payments.length + 1,
        orderId,
        amount,
        status: "SUCCESS",
        transactionId: `TXN-${Date.now()}`
    };

    payments.push(payment);

    res.status(201).json({
        message: "Payment simulated successfully",
        payment
    });
});

// Get all payments
app.get("/payments", (req, res) => {
    res.json(payments);
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Payment Service running on port ${PORT}`);
});
