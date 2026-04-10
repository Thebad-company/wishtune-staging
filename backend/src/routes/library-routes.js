import { Router } from "express";

import { asyncHandler } from "../utils/async-handler.js";

export const createLibraryRoutes = ({ libraryController, requireJwt, optionalJwt }) => {
  const router = Router();

  router.get(
    "/api/library",
    requireJwt,
    asyncHandler(libraryController.getMyLibrary),
  );

  router.get(
    "/api/library/stream/:songId",
    requireJwt,
    asyncHandler(libraryController.streamSong),
  );

  return router;
};
