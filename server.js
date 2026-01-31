const express = require("express");
const productRouter = require("./routes/product");
const db = require("./dbconnection");
const userRouter = require("./routes/users");
const orderRouter = require("./routes/order");
const cors = require("cors");

const app = express();
require("dotenv").config();

app.use(cors());

app.use(express.json()); 

app.use("/products", productRouter);
app.use("/users", userRouter);
app.use("/orders", orderRouter);

app.listen(8081, () => {
	console.log("success...");
});
