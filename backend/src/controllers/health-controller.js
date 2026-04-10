import { HTTP_STATUS } from "../constants/http-status.js";

export const createHealthController = ({ appName, emailMode }) => ({
  getHealth(_req, res) {
    res.status(HTTP_STATUS.OK).json({
      ok: true,
      service: appName,
      emailMode,
      time: new Date().toISOString(),
    });
  },
});
