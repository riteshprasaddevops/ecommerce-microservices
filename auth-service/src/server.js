
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5002;
const JWT_SECRET = process.env.JWT_SECRET || "local-learning-secret-change-me";

const users = [];

// Health check
app.get("/health", (req, res) => {
    res.json({
        service: "Auth Service",
        status: "healthy"
    });
});

// Register
app.post("/register", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password || password.length < 8) {
            return res.status(400).json({
                message: "Email and password (minimum 8 characters) required"
            });
        }

        const existingUser = users.find(u => u.email === email);

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        users.push({
            id: users.length + 1,
            email,
            password: hashedPassword
        });

        res.status(201).json({
            message: "Registration successful"
        });
    } catch (error) {
        res.status(500).json({ message: "Registration failed" });
    }
});

// Login
app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    const user = users.find(u => u.email === email);

    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({
            message: "Invalid email or password"
        });
    }

    const token = jwt.sign(
        { id: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: "1h" }
    );

    res.json({
        message: "Login successful",
        token
    });
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Auth Service running on port ${PORT}`);
});
