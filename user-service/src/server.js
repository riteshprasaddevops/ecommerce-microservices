
const express = require("express");

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 5001;

// Temporary in-memory user data
const users = [
    {
        id: 1,
        name: "Ritesh",
        email: "ritesh@example.com"
    }
];

// Health check API
app.get("/health", (req, res) => {
    res.status(200).json({
        service: "User Service",
        status: "healthy"
    });
});

// Get all users
app.get("/users", (req, res) => {
    res.status(200).json(users);
});

// Get user by ID
app.get("/users/:id", (req, res) => {
    const user = users.find(
        u => u.id === Number(req.params.id)
    );

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.status(200).json(user);
});

// Create a new user
app.post("/users", (req, res) => {
    const { name, email } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            message: "Name and email are required"
        });
    }

    const newUser = {
        id: users.length + 1,
        name,
        email
    };

    users.push(newUser);

    res.status(201).json({
        message: "User created successfully",
        user: newUser
    });
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`User Service running on port ${PORT}`);
});
