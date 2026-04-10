import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { AppError } from "../utils/app-error.js";
import { HTTP_STATUS } from "../constants/http-status.js";
import { logger } from "../config/logger.js";

export const createUploadController = () => {
  return {
    async uploadFile(req, res, next) {
      try {
        if (!req.file) {
          throw new AppError(HTTP_STATUS.BAD_REQUEST, "No file provided", { code: "NO_FILE" });
        }

        const file = req.file;
        const fileExt = file.originalname.split(".").pop();
        const fileName = `${crypto.randomUUID()}.${fileExt}`;
        
        // Determine subfolder based on mimetype and optionally category
        const category = req.body.category;
        
        let typeFolder = "images";
        if (file.mimetype.startsWith("audio/")) {
          typeFolder = "songs";
        } else if (file.mimetype.startsWith("image/")) {
          typeFolder = "images";
        }

        let subfolder = category ? path.join(typeFolder, category) : typeFolder;

        const storageDir = path.join(process.cwd(), "storage", subfolder);
        const filePath = path.join(storageDir, fileName);

        // Ensure directory exists (though it should already based on setup)
        await fs.mkdir(storageDir, { recursive: true });

        // Write file buffer to disk
        await fs.writeFile(filePath, file.buffer);

        logger.info({ fileName, subfolder, originalName: file.originalname }, "File uploaded locally");

        // Construct the public URL correctly using the request host
        const protocol = req.protocol === "https" ? "https" : "http";
        const host = req.get("host");
        // Force replace platform path separators with URL forward slashes
        const urlSubfolder = subfolder.replace(/\\/g, '/');
        const publicUrl = `${protocol}://${host}/api/media/${urlSubfolder}/${fileName}`;

        res.status(HTTP_STATUS.OK).json({
          success: true,
          url: publicUrl,
          fileName,
          path: `/api/media/${urlSubfolder}/${fileName}`
        });
      } catch (error) {
        next(error);
      }
    },
  };
};
