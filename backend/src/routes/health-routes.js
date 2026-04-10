import { Router } from "express";

export const createHealthRoutes = ({ healthController }) => {
  const router = Router();

  router.get("/health", healthController.getHealth);

  return router;
};
