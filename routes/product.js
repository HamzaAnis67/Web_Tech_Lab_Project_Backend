const express = require("express");
const router = express.Router();
const db = require("../dbconnection");

router.post("/add-product", (req, res) => {
	const {
		name,
		description,
		price,
		category,
		subcategory,
		bestseller,
		image,
		sizes,
	} = req.body;

	const imageJson = JSON.stringify(image);
	const sizesJson = JSON.stringify(sizes);

	const sql = `
		INSERT INTO products 
		( name, description, price, image, category, subcategory, sizes, bestseller) 
		VALUES ( ?, ?, ?, ?, ?, ?, ?, ?)`;

	const values = [
		name,
		description,
		price,
		imageJson,
		category,
		subcategory,
		sizesJson,
		bestseller,
	];

	db.query(sql, values, (err, result) => {
		if (err) {
			console.error("Error inserting product:", err);
			return res.status(500).send({ message: "Database error" + err });
		}
		res.status(200).send({ message: "Product Posted Successfully" });
	});
});

router.get("/allproducts", (req, res) => {
	const sql = "SELECT * FROM products";

	db.query(sql, (err, data) => {
		if (err) return res.status(500).json("error: " + err);

		// Parse image (and any other JSON string fields if needed)
		const parsedData = data.map((product) => {
			return {
				...product,
				image: JSON.parse(product.image), // safely parse image JSON string
				sizes: product.sizes ? JSON.parse(product.sizes) : [], // example for sizes
			};
		});

		return res.json(parsedData);
	});
});

router.delete("/deleteproduct", (req, res) => {
	const { id } = req.body; // Get the id from request body

	const sql = "DELETE FROM products WHERE id = ?";
	db.query(sql, [id], (err, data) => {
		if (err) return res.status(500).json("error: " + err);
		return res.json("Product deleted successfully");
	});
});

router.get("/specificproduct", (req, res) => {
	const { id } = req.query; // Use query for GET

	if (!id) return res.status(400).json({ error: "Product ID is required" });

	const sql = "SELECT * FROM products WHERE id = ?";

	db.query(sql, [id], (err, data) => {
		if (err) return res.status(500).json({ error: "Database error: " + err });

		if (data.length === 0)
			return res.status(404).json({ error: "Product not found" });

		const parsedData = data.map((product) => ({
			...product,
			image: product.image ? JSON.parse(product.image) : [],
			sizes: product.sizes ? JSON.parse(product.sizes) : [],
		}));

		return res.json(parsedData[0]); // Assuming you're fetching a specific product
	});
});

module.exports = router;
