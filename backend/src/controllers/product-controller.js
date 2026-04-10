import { HTTP_STATUS } from "../constants/http-status.js";
import { AppError } from "../utils/app-error.js";
import { logger } from "../config/logger.js";

export const createProductController = ({ productModel }) => {
  return {
    async getAllProducts(req, res, next) {
      try {
        const products = await productModel.getAllProducts();
        res.status(HTTP_STATUS.OK).json({ success: true, products });
      } catch (error) {
        next(error);
      }
    },

    async createProduct(req, res, next) {
      try {
        const productData = req.body;
        // Basic validation
        if (!productData.title || !productData.price_value) {
          throw new AppError(HTTP_STATUS.BAD_REQUEST, "Title and price_value are required", {
            code: "MISSING_PRODUCT_FIELDS",
          });
        }
        
        const newProduct = await productModel.createProduct(productData);
        res.status(HTTP_STATUS.CREATED).json({ success: true, product: newProduct });
      } catch (error) {
        next(error);
      }
    },
  };
};
