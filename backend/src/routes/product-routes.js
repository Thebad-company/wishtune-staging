import express from "express";

export const createProductRoutes = ({ controllers, middlewares }) => {
  const router = express.Router();

  // Public access
  router.get("/", controllers.product.getAllProducts);

  // Admin access only
  router.post("/", middlewares.requireJwt, middlewares.requireAdmin, controllers.product.createProduct);

  return router;
};
