
const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const User = mongoose.model("User");

// FIXED: NoSQL Injection prevented by casting email to string
router.post("/demo-login", async (req, res) => {
    try {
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
