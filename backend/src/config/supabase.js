import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.supabaseUrl;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.supabaseServiceRoleKey;

// Create Supabase client strictly for Storage operations
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

export default supabase;
