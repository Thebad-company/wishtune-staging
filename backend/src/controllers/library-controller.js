import fs from "node:fs";
import path from "node:path";
import { HTTP_STATUS } from "../constants/http-status.js";
import { config } from "../config/env.js";

export const createLibraryController = ({ libraryService }) => ({
  async getMyLibrary(req, res) {
    const userEmail = req.auth.email;
    const isAdmin = config.admin.emails.includes(userEmail.toLowerCase());

    // Admins see all products so they can preview/test any track
    const items = isAdmin
      ? await libraryService.getAllProducts()
      : await libraryService.getLibraryByEmail(userEmail);

    res.status(HTTP_STATUS.OK).json({
      ok: true,
      items,
    });
  },
  async streamSong(req, res) {
    const songId = req.params.songId;
    const userEmail = req.auth?.email;

    // Prevent directory traversal attacks
    const safeSongId = path.basename(songId, '.mp3');
    
    // Require authentication
    if (!userEmail) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        ok: false,
        error: "Authentication required to stream songs.",
      });
    }

    const productId = safeSongId;
    
    // Admins can stream any song without ownership check
    const isAdmin = config.admin.emails.includes(userEmail.toLowerCase());
    
    if (!isAdmin) {
      // Verify ownership for non-admin users
      const isOwned = await libraryService.verifyItemOwnership(userEmail, productId);
      if (!isOwned) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({
          ok: false,
          error: "Forbidden: You do not own this song.",
        });
      }
    }
    
    // Get product details to find the correct file path
    const product = await libraryService.getProductById(productId);
    if (!product || !product.experience?.audio_url) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        ok: false,
        error: "Product audio file not configured",
      });
    }
    
    // Extract file path from audio_url (e.g., /api/media/songs/sleep/everything-sleep.mp3)
    // Convert to storage path: storage/songs/sleep/everything-sleep.mp3
    const audioPath = product.experience.audio_url.replace('/api/media/', '');
    const filePath = path.resolve(process.cwd(), "storage", audioPath);

    if (!fs.existsSync(filePath)) {
         return res.status(HTTP_STATUS.NOT_FOUND).json({
           ok: false,
           error: "Song file not found on server",
         });
    }

    const stat = fs.statSync(filePath);
    const totalSize = stat.size;
    const range = req.headers.range;

    // Get origin from request
    const origin = req.get("origin") || "http://localhost:5173";
    
    // Set CORS headers BEFORE writeHead
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS, HEAD");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, Range");
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Expose-Headers", "Content-Range, Content-Length, Content-Type, Accept-Ranges");
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Content-Type", "audio/mpeg");

    if (range) {
      // Handle HTTP Range Request (206 Partial Content)
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : totalSize - 1;

      if (start >= totalSize || end >= totalSize) {
        res.status(416).setHeader("Content-Range", `bytes */${totalSize}`).end();
        return;
      }

      const chunksize = end - start + 1;
      const fileStream = fs.createReadStream(filePath, { start, end });

      res.status(HTTP_STATUS.PARTIAL_CONTENT);
      res.setHeader("Content-Range", `bytes ${start}-${end}/${totalSize}`);
      res.setHeader("Content-Length", chunksize);

      fileStream.pipe(res);
    } else {
      // Handle Full File Request (200 OK)
      res.status(HTTP_STATUS.OK);
      res.setHeader("Content-Length", totalSize);
      fs.createReadStream(filePath).pipe(res);
    }
  },
});
