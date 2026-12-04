import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  !supabaseUrl.includes('seu-projeto')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
```[span_1](start_span)[span_1](end_span)

### Como guardar e avançar

* Cole o código acima na caixa de edição e toque em **Commit changes...** para confirmar na branch `main`.
* Depois de guardar, apague a cópia solta `supabaseClient.js` que estava na raiz do repositório **RendaViva** (abra o ficheiro na raiz → toque em **`⋮`** → **Delete file** → **Commit changes...**).
* Repita o mesmo procedimento para os restantes ficheiros soltos na raiz (`api/billing/mp-pix.js`, `api/billing/mp-webhook.js`, `api/billing/kiwify-webhook.js` e `api/admin/users.js`), enviando sempre o respetivo código e apagando depois a cópia solta na raiz.

Se precisar do código de algum dos outros ficheiros para colar no GitHub, envie o ficheiro ou diga qual deles está a criar agora.
