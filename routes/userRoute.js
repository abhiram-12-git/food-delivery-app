const express = require("express");
const controller = require("../controllers/UserController");
const resetController = require("../controllers/ResetPasswordController");

const router = express.Router();

router.post("/register", controller.register);
router.post("/login", controller.login);
router.post("/request-reset", resetController.requestReset);
router.post("/reset-password", resetController.resetPassword);
router.get("/all", controller.list);
router.get("/get/:id", controller.getById);
router.post(":id/orders", controller.addOrder);
router.get(":id/orders", controller.getOrders);

module.exports = router;


