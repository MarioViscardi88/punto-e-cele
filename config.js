// Punto e Cele — configurazione
// Libreria condivisa: qui va l'indirizzo del server della libreria.
// Questo usa il Worker Cloudflare della cartella libreria-cloudflare/ (risponde come Supabase).
// In alternativa puoi mettere Project URL e chiave "anon public" di un progetto Supabase (vedi supabase.sql).
// Se lasci vuoto supabaseUrl, l'app funziona lo stesso e salva i disegni solo su questo dispositivo.
window.PEC_CONFIG = {
  supabaseUrl: "https://punto-e-cele.brain-walking.workers.dev",
  supabaseKey: "pubblica",  // il Worker non usa chiavi; con Supabase qui va la chiave "anon public"
  codice: "https://github.com/MarioViscardi88/punto-e-cele"
};
