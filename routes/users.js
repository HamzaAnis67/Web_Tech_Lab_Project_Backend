const express = require("express");
const router = express.Router();
const db = require("../dbconnection");
const bcrypt = require("bcrypt");
const saltRounds = 10;
const jwt = require("jsonwebtoken");

router.post("/register", async (req, res) => {
	const { name, email, password } = req.body;

	try {
		// Step 1: Check if email already exists
		const checkSql = "SELECT * FROM users WHERE email = ?";
		db.query(checkSql, [email], async (err, result) => {
			if (err) {
				console.error("Database error:", err);
				return res.status(500).send({ message: "Database error" });
			}

			if (result.length > 0) {
				// Email already exists
				return res.status(400).send({ message: "Email already registered" });
			}

			// Step 2: Hash the password
			const hashedPassword = await bcrypt.hash(password, saltRounds);

			// Step 3: Insert new user
			const insertSql = `
				INSERT INTO users (name, email, password)
				VALUES (?, ?, ?)`;
			db.query(insertSql, [name, email, hashedPassword], (err, result) => {
				if (err) {
					console.error("Error inserting user:", err);
					return res.status(500).send({ message: "Error inserting user" });
				}
				res.status(200).send({ message: "User registered successfully" });
				console.log("User registered");
			});
		});
	} catch (err) {
		console.error("Server error:", err);
		res.status(500).send({ message: "Internal server error" });
	}
});

router.post("/login", async (req, res) => {
	const { email, password } = req.body;
	try {
		// Step 1: Query the database to find the user
		const sql = "SELECT * FROM users WHERE email = ?";
		db.query(sql, [email], async (err, result) => {
			if (err) {
				console.error("Database error:", err);
				return res.status(500).send({ message: "Database error" });
			}
			if (result.length > 0) {
				const user = result[0]; // Take the first user result
				const matched = await bcrypt.compare(password, user.password);

				if (matched) {
					const token = jwt.sign(
						{ _id: user.user_id },
						process.env.jwt_secret,
						{
							expiresIn: "30d",
						}
					);
					res.send({ message: "Login Successful", user: user, token });
				} else {
					res.send({ message: "Password Incorrect" });
				}
			} else {
				res.send({ message: "User not found" });
			}
		});
	} catch (error) {
		console.error("Login error:", error);
		res.status(500).send({ message: "An error occurred" });
	}
});

router.get("/allusers", (req, res) => {
	const sql = "SELECT * From users";
	db.query(sql, (err, data) => {
		if (err) return res.json("error: " + err);
		return res.json(data);
	});
});

module.exports = router;
