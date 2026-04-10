import express from "express";
import multer from "multer";

export const createUploadRoutes = ({ controllers, middlewares }) => {
  const router = express.Router();
  
  // Configure multer to hold the file in memory buffer
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 100 * 1024 * 1024, // 100MB limit
    },
  });

  // Only admins can upload files
  router.post(
    "/",
    middlewares.requireJwt,
    middlewares.requireAdmin,
    upload.single("file"),
    controllers.upload.uploadFile
  );

  return router;
};
