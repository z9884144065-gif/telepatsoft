import { createClient } from '@supabase/supabase-js';

// Ваш URL из Supabase
const supabaseUrl = 'https://wdhquexgkghovdqrhqwf.supabase.co';

// ВАШ КЛЮЧ (Вставьте сюда ваш длинный ключ из Supabase. Он начинается на sb_publishable_ или eyJ...)
const supabaseKey = 'sb_publishable_uCcoajr5XSXCFGT1kNVTHg_QGPwDkrR';

export const supabase = createClient(supabaseUrl, supabaseKey);
