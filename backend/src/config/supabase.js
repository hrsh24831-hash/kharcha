import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.supabaseUrl || 'https://placeholder.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.supabaseServiceRoleKey || 'placeholder_key';

// Create Supabase client strictly for Storage operations
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

export default supabase;
