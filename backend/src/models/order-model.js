import { supabase } from "../config/supabase.js";
import { logger } from "../config/logger.js";

/**
 * createOrderModel - Factory to create Order and Email Event model functions
 * Supporting both legacy local JSON and Supabase
 */
export const createOrderModel = ({ maxRecords = 100 } = {}) => {
  return {
    /**
     * recordPurchase - Record a successful purchase for library access
     * @param {Object} purchase - { email, orderId, items: [{ id, title, deliveryUrl, quantity, unitPrice }] }
     */
    async recordPurchase(purchase) {
      if (!purchase || !purchase.email || !Array.isArray(purchase.items)) {
        logger.error({ purchase }, "Invalid purchase data for recording");
        return false;
      }

      const normalizedEmail = purchase.email.toLowerCase();
      const orderId = purchase.orderId || purchase.order_id;
      const gatewayPaymentId = purchase.gatewayPaymentId || null;
      
      // 1. Fetch existing items for this order to handle idempotency manually
      const { data: existingItems, error: fetchError } = await supabase
        .from('user_library')
        .select('id, item_id, gateway_payment_id')
        .eq('order_id', orderId)
        .eq('email', normalizedEmail);

      if (fetchError) {
        logger.error({ err: fetchError, orderId }, "Error checking existing library items");
        return false;
      }

      const existingItemIds = new Set(existingItems?.map(i => i.item_id) || []);
      const itemsToInsert = [];
      const idsToUpdate = [];

      for (const item of purchase.items) {
        const itemId = item.id || item.item_id;
        if (!itemId) continue;

        if (existingItemIds.has(itemId)) {
          // Check if we need to update the gateway_payment_id
          const existing = existingItems.find(i => i.item_id === itemId);
          if (gatewayPaymentId && !existing.gateway_payment_id) {
            idsToUpdate.push(existing.id);
          }
        } else {
          itemsToInsert.push({
            email: normalizedEmail,
            order_id: orderId,
            gateway_payment_id: gatewayPaymentId,
            item_id: itemId,
            title: item.title,
            delivery_url: item.deliveryUrl || item.delivery_url || null,
            quantity: item.quantity || 1,
            unit_price: item.unitPrice || item.unit_price || 0,
            purchased_at: purchase.purchasedAt || new Date().toISOString()
          });
        }
      }

      // 2. Perform updates if needed
      if (idsToUpdate.length > 0 && gatewayPaymentId) {
        const { error: updateError } = await supabase
          .from('user_library')
          .update({ gateway_payment_id: gatewayPaymentId })
          .in('id', idsToUpdate);
        
        if (updateError) {
          logger.error({ err: updateError, idsToUpdate }, "Error updating gateway_payment_id in library");
        }
      }

      // 3. Perform inserts if needed
      if (itemsToInsert.length > 0) {
        const { error: insertError } = await supabase
          .from('user_library')
          .insert(itemsToInsert);

        if (insertError) {
          logger.error({ err: insertError, email: normalizedEmail }, "Error inserting library items");
          return false;
        }
      }

      return true;
    },

    /**
     * getLibraryByEmail - Get all purchased items for a user
     */
    async getLibraryByEmail(email) {
      const normalizedEmail = email.toLowerCase();
      
      // Try to fetch with a join to get fresh product metadata (like image)
      const { data, error } = await supabase
        .from('user_library')
        .select('*, products(id, title, image, experience)')
        .eq('email', normalizedEmail)
        .order('purchased_at', { ascending: false });

      // Detect if join failed (some rows have empty products array/object)
      const hasMissingProducts = !data || data.some(row => {
        const p = Array.isArray(row.products) ? row.products : [row.products];
        return !p[0];
      });

      if (error || !data || data.length === 0 || hasMissingProducts) {
        // --- FALLBACK: SMART LOOKUP FOR IMAGES AND METADATA ---
        const fallback = await supabase
          .from('user_library')
          .select('*')
          .eq('email', normalizedEmail)
          .order('purchased_at', { ascending: false });
        
        if (fallback.error || !fallback.data) {
          if (fallback.error) logger.error({ err: fallback.error }, "Library fallback query failed");
          return [];
        }

        const itemIds = [...new Set(fallback.data.map(row => row.item_id).filter(Boolean))];
        let productsMap = {};

        if (itemIds.length > 0) {
          const { data: productData } = await supabase
            .from('products')
            .select('id, image, title, experience')
            .in('id', itemIds);
          
          if (productData) {
            productsMap = productData.reduce((acc, p) => ({ ...acc, [p.id]: p }), {});
          }
        }
        
        // --- CLEANUP: Only return items that exist in the active 'products' table ---
        return fallback.data
          .filter(row => productsMap[row.item_id]) // Row is invalid if not in products table
          .map(row => {
            const prod = productsMap[row.item_id];
            return {
              ...row,
              title: prod.title || row.title,
              image: prod.image || "",
              experience: prod.experience || null,
              // Extract nested metadata if present, fallback to top-level if migration occurred
              audioUrl: prod.experience?.audio_url || prod.audio_url || null,
              embedCode: prod.experience?.embed_code || prod.embed_code || null,
            };
          });
      }

      // Format successful join results
      return data.map(row => {
        const product = Array.isArray(row.products) ? row.products[0] : row.products;
        return {
          ...row,
          title: product?.title || row.title,
          image: product?.image || "",
          experience: product?.experience || null,
          audioUrl: product?.experience?.audio_url || product?.audio_url || null,
          embedCode: product?.experience?.embed_code || product?.embed_code || null,
          products: undefined // Clean up join artifact
        };
      });
    },

    /**
     * listPendingOrders - Legacy/Support (Admin context)
     */
    async listPendingOrders(limit = 20) {
      const { data, error } = await supabase
        .from('pending_orders')
        .select('*')
        .eq('status', 'PENDING')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        logger.error({ err: error }, "Error listing pending orders");
        return [];
      }
      return data || [];
    },

    /**
     * listPendingOrdersByEmail - Get pending orders for a specific user
     */
    async listPendingOrdersByEmail(email, limit = 10) {
      const { data, error } = await supabase
        .from('pending_orders')
        .select('*')
        .eq('status', 'PENDING')
        .eq('email', email)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        logger.error({ err: error, email }, "Error listing pending orders by email");
        return [];
      }
      return data || [];
    },

    /**
     * createPendingOrder - Store an order before payment
     */
    async createPendingOrder({ orderId, email, phone, amount, items }) {
      const pendingOrder = {
        id: orderId,
        email: email,
        phone: phone || null,
        amount,
        items,
        status: 'PENDING',
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('pending_orders')
        .insert(pendingOrder)
        .select()
        .single();

      if (error) {
        logger.error({ err: error, orderId }, "Error creating pending order");
        throw error;
      }
      return data;
    },

    /**
     * getPendingOrder - Get a single pending order by ID
     */
    async getPendingOrder(orderId) {
      const { data, error } = await supabase
        .from('pending_orders')
        .select('*')
        .eq('id', orderId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // Not found
          return null;
        }
        logger.error({ err: error, orderId }, "Error fetching pending order");
        return null;
      }
      return data;
    },

    /**
     * updateOrderStatus - Mark order as PAID and record fulfillment
     */
    async updateOrderStatus(orderId, status) {
      const { data, error } = await supabase
        .from('pending_orders')
        .update({ status })
        .eq('id', orderId)
        .select()
        .single();

      if (error) {
        logger.error({ err: error, orderId }, "Error updating pending order status");
        return null;
      }
      return data;
    },

    /**
     * updatePendingOrderStatus - Update order status with additional gateway metadata
     */
    async updatePendingOrderStatus(orderId, status, metadata = {}) {
      const updateData = {
        status,
        ...metadata
      };

      const { data, error } = await supabase
        .from('pending_orders')
        .update(updateData)
        .eq('id', orderId)
        .select()
        .single();

      if (error) {
        logger.error({ err: error, orderId, status }, "Error updating pending order status with metadata");
        return null;
      }
      return data;
    },

    /**
     * createEmailEvent - Track email delivery attempts
     */
    async createEmailEvent({ orderId, email, provider, status, sentAt }) {
      const emailEvent = {
        order_id: orderId,
        email: email.toLowerCase(),
        provider,
        status,
        sent_at: sentAt || new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('email_events')
        .insert(emailEvent)
        .select()
        .single();

      if (error) {
        logger.error({ err: error, orderId }, "Error creating email event");
        return null;
      }
      return data;
    }
  };
};
