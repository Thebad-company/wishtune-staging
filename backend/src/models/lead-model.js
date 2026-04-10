import { supabase } from "../config/supabase.js";

export const leadModelSchema = Object.freeze({
  email: "string",
  source: "string",
  metadata: "object",
  capturedAt: "string",
});

export const createLeadModel = ({ maxRecords }) => {
  return {
    schema: leadModelSchema,
    async create(leadRecord) {
      const insertData = {
        email: leadRecord.email,
        source: leadRecord.source,
        metadata: leadRecord.metadata,
        created_at: leadRecord.capturedAt || new Date().toISOString()
      };

      const { data, error } = await supabase.from('leads').insert(insertData).select().single();
      
      if (error) {
        console.error("Error creating lead:", error);
      }
      
      return leadRecord;
    },
    async list(limit = 50) {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
        
      if (error) {
        console.error("Error listing leads:", error);
        return [];
      }
      
      return data.map(d => ({
        email: d.email,
        source: d.source,
        metadata: d.metadata,
        capturedAt: d.created_at
      }));
    },
  };
};
