
const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const User = mongoose.model("User");

// INTENTIONALLY VULNERABLE: NoSQL Injection
router.post("/demo-login", async (req, res) => {
    try {
        if (typeof req.body.email !== 'string') {
            return res.status(400).json({
                message: "Email must be a string"
            });
        }

        const user = await User.findOne({
            email: String(req.body.email)
        });

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        res.json({ message: "User found" });

    } catch (error) {
        res.status(500).json({
            message: "Server error"
        });
    }
});

module.exports = router;
