const express = require("express");
const router = express.Router();
const db = require("../dbconnection");

router.get("/allorders", (req, res) => {
	const sql = "SELECT * From orders";
	db.query(sql, (err, data) => {
		if (err) return res.json("error: " + err);
		return res.json(data);
	});
});

router.get("/allorderitems", (req, res) => {
	const sql = "SELECT * From order_items";
	db.query(sql, (err, data) => {
		if (err) return res.json("error: " + err);
		return res.json(data);
	});
});

router.post("/add-order", (req, res) => {
	const {
		first_name,
		last_name,
		email,
		street,
		city,
		state,
		zipcode,
		country,
		phone,
		user_id,
		total_price,
	} = req.body;

	const sql = `
		INSERT INTO orders
		(first_name, last_name, email, street, city, state, zipcode, country, phone, user_id, total_price)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?,?,?)`;

	const values = [
		first_name,
		last_name,
		email,
		street,
		city,
		state,
		zipcode,
		country,
		phone,
		user_id,
		total_price,
	];

	db.query(sql, values, (err, result) => {
		if (err) {
			console.error("Error inserting order:", err);
			return res.status(500).send({ message: "Database error" + err });
		}
		res.status(200).send({
			message: "Order Posted Successfully",
			orderid: result.insertId,
		});
	});
});

router.post("/add-orderItems", (req, res) => {
	const { order_id, cart } = req.body;

	let inserted = 0;
	let hasError = false;

	cart.forEach((item, index) => {
		const sql =
			"INSERT INTO order_items (order_id, product_id, quantity, size) VALUES (?, ?, ?, ?)";
		const values = [order_id, item.id, item.quantity, item.size];

		db.query(sql, values, (err, result) => {
			if (err) {
				if (!hasError) {
					hasError = true;
					console.error("Error inserting order item:", err);
					return res
						.status(500)
						.send({ message: "Database error: " + err.message });
				}
				return; // Prevent further execution
			}

			inserted++;

			// If all items are inserted successfully, send response once
			if (inserted === cart.length && !hasError) {
				res.status(200).send({
					message: "Order Items Posted Successfully",
				});
			}
		});
	});
});

router.put("/updatestatus", (req, res) => {
	const { order_id, shipping_status } = req.body;

	if (!order_id || !shipping_status) {
		return res
			.status(400)
			.json({ error: "Missing order_id or shipping_status" });
	}

	const sql = "UPDATE orders SET shipping_status = ? WHERE order_id = ?";
	db.query(sql, [shipping_status, order_id], (err, result) => {
		if (err) {
			console.error("DB update error:", err);
			return res.status(500).json({ error: "Database error" });
		}
		res.json({ message: "Shipping status updated", result });
	});
});

module.exports = router;
