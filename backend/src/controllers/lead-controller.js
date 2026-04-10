import { HTTP_STATUS } from "../constants/http-status.js";

export const createLeadController = ({ leadService }) => ({
  async captureLead(req, res) {
    await leadService.captureLead(req.validatedBody);
    res.status(HTTP_STATUS.OK).json({ ok: true });
  },
});
