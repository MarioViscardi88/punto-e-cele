# Punto e Cele

Web app open source per il ricamo: scegli un soggetto, l'app lo mostra come disegno a linea in stile naif, lo metti bianco su nero sullo schermo dell'iPad, appoggi il tessuto e lo ricalchi.

- **Cerca o detta** un soggetto (es. «gatto», «barca a vela», «falce e martello»).
- **Oltre 2.000 disegni pronti**, gratis e senza account (da [Lucide](https://lucide.dev), licenza ISC), resi con un tratto a mano libera. Tocchi il disegno e vai subito al ricamo.
- **Disegni nuovi con Gemini:** se il soggetto non è tra quelli pronti, l'app lo fa disegnare a Gemini (Google), gratis per chi la usa. La chiave Gemini sta solo sul server della libreria (`libreria-cloudflare/`, secret `GEMINI_KEY`, impostata con `wrangler secret put GEMINI_KEY`), con un tetto di 300 disegni nuovi al giorno.
- **Soggetto nuovo:** se non è nella galleria l'app chiede «Lo disegno io?»; con **OK** lo disegna. Poi puoi chiedere modifiche a parole o a voce («più stilizzato», «da sommelier», «fanne un altro»), finché ti piace.
- **Da una foto 📷:** scatti o scegli una foto e Gemini Flash Image (Google) la ridisegna a linee nello stesso stile; poi puoi chiedere modifiche come per gli altri. Tetto di 50 disegni da foto al giorno, perché le immagini costano qualche centesimo. La foto non viene salvata: sul server resta solo il disegno.
- **Galleria condivisa:** un disegno nuovo, da parola o da foto, entra nella galleria («I disegni fatti») solo quando scegli «Ricama»; le versioni intermedie non si salvano e con «Scarta» lo butti via. La galleria la vede chiunque apra l'app.
- **Ricama:** outline bianco su schermo nero, oppure outline **a colori**: il disegno è diviso in parti (testa, zampe, foglie…), si tocca una parte e si sceglie il suo colore. «Altri colori» li cambia tutti, «Altre parti» lo divide in un altro modo. Un dito sposta il disegno, due dita lo ingrandiscono o rimpiccioliscono; il cursore regola lo spessore della linea. Con **OK** si blocca tutto: nessun tocco sposta o ingrandisce più il disegno mentre ricalchi. Per uscire tieni premuto **Fatto** per 3 secondi.
- **Torna com'era:** disegni nuovi, colori e schemi a punto croce ricordano gli ultimi 5 stati visti, con le frecce avanti e indietro.
- **Disegni a colori in galleria:** con OK il disegno a colori entra nei «Disegni fatti» con la miniatura a colori (colonna `colori` della tabella `disegni`).
- **Libreria condivisa:** ogni disegno ricalcato finisce nella libreria comune, con il più recente in alto.

### Punto croce
L'interruttore in alto ha tre voci: **Ricamo** (punto indietro), **Margherita** (punto margherita e catenella) e **Punto croce**. Ricamo e Margherita hanno la stessa galleria; cambia come vengono disegnati i soggetti nuovi e come si vedono i punti.

Nel disegno a schermo intero «Linea» mostra la linea da seguire, «Punti» i singoli punti (`punti.js`): lunghezza in mm scelta con un cursore (3 mm punto indietro, 5 mm margherita). «Taratura» misura lo schermo con una moneta da 1 euro.
- **Da dove nasce uno schema:** da una parola, da una foto o da un disegno del ricamo. Il tasto «Fanne un punto croce» offre due versioni: colorata da Gemini come i classici, oppure a un colore che segue le linee.
- **Come si fa lo schema:** Gemini disegna un'illustrazione a colori piatti, al massimo 80 al giorno. Poi è l'app a trasformarla in quadretti, scegliendo i colori più vicini tra i 428 fili DMC; accanto a ognuno mette l'Anchor più simile. Si regolano:
  - colori, da 2 a 40;
  - larghezza in quadretti o in cm;
  - tessuto: Aida 11/14/16/18 o lino 28/32/36 su 2 fili.
- **Sullo schermo:** quadretti colorati, simboli o tutti e due. Righe e colonne sono numerate ogni 10. Due dita ingrandiscono. Un tocco segna un punto come fatto: i segni restano su quel dispositivo.
- **A mano:** in «Modifica» scegli un filo o la gomma nella legenda e tocchi i quadretti. Le modifiche si possono chiedere anche a parole.
- **Stampa / PDF:** la prima pagina ha legenda e miniatura, poi la griglia è divisa in pagine A4 con i simboli.
- **Galleria degli schemi:** uno schema entra nella galleria comune solo con «Salva schema». «Scarta» lo butta via.
- I colori dei fili sono indicativi: vengono da [sharlagelfand/dmc](https://github.com/sharlagelfand/dmc) (dati di adrianj/CrossStitchCreator) e da [hypercompetent/xstitch](https://github.com/hypercompetent/xstitch). Ogni schermo li mostra un po' diversi.

Tutto è in file statici, senza passaggi di build: `index.html`, `app.js`, `contorni.js` (parti dell'outline a colori), `punti.js` (dalle linee ai punti), `puntocroce.js`, `fili.js`, `negozio.js` (fili DMC → prodotti di Spazio Ricamo, per la sezione «Da comprare»; «Aggiungi tutti» usa il loro `checkout-link` di WooCommerce, che sostituisce il carrello), `icone.js`, `config.js`.

## Metterla online

### 1. Libreria condivisa
La versione online usa un piccolo server su Cloudflare (Worker + database D1), nella cartella `libreria-cloudflare/`: risponde come Supabase, quindi l'app non cambia. Per rifarlo sul tuo account: `wrangler d1 create punto-e-cele`, metti l'id in `wrangler.jsonc`, poi `wrangler d1 execute punto-e-cele --remote --file schema.sql` e `wrangler deploy`. Per togliere un disegno: Cloudflare → D1 → `punto-e-cele` → tabella `disegni`.

In alternativa puoi usare Supabase (gratis):
1. Crea un account su [supabase.com](https://supabase.com) e poi un nuovo progetto.
2. Apri **SQL Editor**, incolla tutto il contenuto di `supabase.sql` e premi **Run**. Così crei la tabella e ci metti dentro il primo disegno, la falce e martello.
3. Vai in **Project Settings → API**, copia *Project URL* e la chiave *anon public* e incollale in `config.js`.

Se `config.js` resta vuoto l'app funziona lo stesso, ma ogni dispositivo tiene solo i suoi disegni.

Dall'app i disegni si possono vedere e aggiungere, ma non cancellare. Per toglierne uno vai in Supabase → Table Editor → `disegni`.

### 2. Codice pubblico su GitHub
1. Crea un repository pubblico su [github.com/new](https://github.com/new) e chiamalo `punto-e-cele`.
2. Carica tutti i file di questa cartella con «uploading an existing file», oppure da terminale:
   ```
   git init && git add . && git commit -m "Punto e Cele"
   git branch -M main
   git remote add origin https://github.com/TUO-UTENTE/punto-e-cele.git
   git push -u origin main
   ```
3. Se vuoi che in fondo all'app compaia il link al codice, aggiungi `codice: "https://github.com/TUO-UTENTE/punto-e-cele"` in `config.js`.

### 3. Sito su Netlify
1. Su [app.netlify.com](https://app.netlify.com) scegli **Add new site → Import an existing project → GitHub** e seleziona `punto-e-cele`.
2. Lascia vuoti *Build command* e *Publish directory* e premi **Deploy**.
3. In **Site configuration → Change site name** scrivi `punto-e-cele`: l'indirizzo diventa `punto-e-cele.netlify.app`.

Da quel momento, ogni modifica caricata su GitHub va online da sola.

## Sull'iPad
- Apri il sito in Safari e scegli **Condividi → Aggiungi alla schermata Home**: così l'app si apre a tutto schermo.
- Quando ricalchi, alza la luminosità al massimo.
- Per bloccare davvero anche i gesti di sistema (barra in basso, Centro di Controllo) attiva **Impostazioni → Accessibilità → Accesso guidato**. Poi, nell'app, premi tre volte il tasto laterale.

## Licenza
Codice MIT (vedi `LICENSE`). Disegni pronti © Lucide Contributors, licenza ISC (vedi `LICENSE-LUCIDE`).
