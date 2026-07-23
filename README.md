# MINI_ERP v2

Gestionale minimale a scopo didattico. Anagrafica dipendenti con reparti:
elenco, ricerca, creazione, modifica, eliminazione singola e multipla.

Un'unica applicazione Next.js in TypeScript — schermata e API nello stesso
programma — con PostgreSQL in un container Docker.

![La schermata dei dipendenti](img/tabella.png)

---

## Stack

| Livello | Tecnologie |
|---|---|
| Interfaccia | React 19 · Ant Design 5 · React Hook Form |
| Applicazione | Next.js 15 (App Router) · TypeScript · Server Components e Server Actions |
| Validazione | Zod — schemi condivisi fra server e form |
| Database | PostgreSQL in Docker · Prisma 7 (adapter `@prisma/adapter-pg`) |
| Strumenti | VS Code · Postman · Prisma Studio · Draw.io |

Tutto il progetto è in **TypeScript**, dalla pagina fino al database.

---

## Avvio rapido

Prerequisiti: Node 22+, Docker Desktop avviato.

```bash
npm install                 # installa e genera il client Prisma
docker compose up -d        # PostgreSQL sulla porta 5434
npx prisma migrate deploy   # crea le tabelle
npm run db:seed             # 5 dipendenti di prova (facoltativo)
npm run dev                 # apri http://localhost:3000
```

L'indirizzo `/` rimanda subito a `/dipendenti`, che è la schermata vera.

Non serve accendere due terminali e non serve configurare CORS: schermata e
API girano nello stesso processo, sulla stessa porta.

---

## I nomi dei file: perché sono quelli

Questa è la prima cosa da capire, perché tutto il resto ne discende.

In Next.js **il nome del file dice a cosa serve, la cartella dice dove sta**.
Sono nomi obbligatori: rinominandoli, l'applicazione smette di funzionare.

| Nome | Significa |
|---|---|
| `page.tsx` | la schermata di questa cartella |
| `route.ts` | le API di questa cartella |
| `layout.tsx` | la cornice attorno alle schermate |
| `actions.ts` | le operazioni di scrittura (nome libero, non obbligatorio) |
| `[id]` | pezzo di indirizzo che cambia |

Quindi la stessa parola compare più volte, ma in cartelle diverse — e la
cartella è l'indirizzo:

| File | Indirizzo che serve |
|---|---|
| `app/page.tsx` | `/` |
| `app/dipendenti/page.tsx` | `/dipendenti` |
| `app/api/dipendenti/route.ts` | `/api/dipendenti` |
| `app/api/dipendenti/[id]/route.ts` | `/api/dipendenti/7` |

Non esiste nessun file dove si dichiarano gli indirizzi: la struttura delle
cartelle **è** l'elenco degli indirizzi. `app/api/dipendenti/[id]/` significa
già `/api/dipendenti/:id`.

Se nell'editor ti ritrovi due schede chiamate `route.ts`, guarda la cartella:
quella dentro `[id]` è il singolo dipendente, l'altra è l'elenco.

---

## Struttura

```
MINI_ERP_V2/
│
├── docker-compose.yml          PostgreSQL, porta 5434
├── prisma.config.ts            connessione per i comandi da terminale
│
├── prisma/
│   ├── schema.prisma           model Dipendenti, Reparto · enum Ruolo, Tipo_reparto
│   ├── migrations/             la storia delle modifiche alle tabelle
│   └── seed.ts                 dipendenti di prova
│
├── lib/                        il codice condiviso, senza pagine né richieste
│   ├── prisma.ts               collegamento al database, istanza unica
│   ├── schemas.ts              le regole di validazione (Zod)
│   ├── dipendenti.service.ts   funzioni di appoggio, traduzione degli errori
│   └── tipi.ts                 i tipi, ricavati dallo schema
│
└── app/
    ├── layout.tsx              cornice comune
    ├── page.tsx                pagina iniziale, manda a /dipendenti
    ├── globals.css
    │
    ├── dipendenti/             LA SCHERMATA
    │   ├── page.tsx            legge il database e mostra
    │   ├── actions.ts          crea, modifica, elimina
    │   └── components/
    │       ├── GestioneDipendenti.tsx   tiene insieme il resto
    │       ├── BarraDipendenti.tsx      titolo e pulsanti
    │       ├── TabellaDipendenti.tsx    l'elenco
    │       ├── FormDipendente.tsx       finestra crea/modifica
    │       └── ConfermaElimina.tsx      finestra "sei sicuro?"
    │
    └── api/dipendenti/         LE API, per Postman e altri programmi
        ├── route.ts            elenco: GET, POST, DELETE multiplo
        └── [id]/route.ts       singolo: GET, PUT, DELETE

uml/                            7 diagrammi Draw.io
```

**Il flusso.** Schermata: `page.tsx → actions.ts → schemas → Prisma → PostgreSQL`.
API: `route.ts → schemas → Prisma → PostgreSQL`.

Due strade diverse che, dopo il primo passo, percorrono lo stesso corridoio.

---

## Dove gira il codice

![Architettura](img/architettura.png)

Non ci sono le cartelle `backend/` e `frontend/`: c'è **un processo solo**,
sulla porta 3000. La separazione però esiste eccome, e passa per i file.

Un file gira **sul server** salvo diversa indicazione. Gira **anche nel
browser** se ha `'use client'` scritto in cima — cosa che serve quando ci
sono pulsanti da cliccare, campi da compilare o qualcosa da ricordare fra un
clic e l'altro.

| Solo sul server | Anche nel browser |
|---|---|
| `lib/prisma.ts` | `GestioneDipendenti.tsx` |
| `lib/dipendenti.service.ts` | `BarraDipendenti.tsx` |
| `app/dipendenti/page.tsx` | `TabellaDipendenti.tsx` |
| `app/dipendenti/actions.ts` | `FormDipendente.tsx` |
| `app/api/dipendenti/route.ts` | `ConfermaElimina.tsx` |

`lib/schemas.ts` e `lib/tipi.ts` girano in tutti e due i posti: sono le regole
e i tipi, e servono a entrambi.

**Il confine è controllato dal compilatore.** Se provi a usare `prisma` dentro
un file `'use client'`, il programma non compila e ti dice perché. L'errore
arriva mentre scrivi, non a cose fatte.

---

## Le due strade verso il database

Ci sono due modi di arrivare ai dati, e servono a due pubblici diversi.

```
   LA SCHERMATA                    POSTMAN
        │                             │
        ▼                             ▼
   actions.ts              api/dipendenti/route.ts
        │                             │
        └─────────────┬───────────────┘
                      ▼
              lib/schemas.ts            le regole
              lib/dipendenti.service.ts le funzioni comuni
                      ▼
                   Prisma
                      ▼
                 PostgreSQL
```

**La schermata non usa le API.** Quando clicchi "Salva", il browser non fa una
`fetch` verso `/api/dipendenti`: chiama direttamente `creaDipendente()` di
`actions.ts`. È una funzione che *sembra* locale ma gira sul server — il
codice che contiene non viene mai scaricato dal browser.

**Le API restano** per Postman e per eventuali altri programmi che devono
leggere e scrivere i dipendenti da fuori.

Il punto è che le due strade non si contraddicono: entrambe passano per
`lib/schemas.ts` e `lib/dipendenti.service.ts`. Stessi controlli, stessi
messaggi, stessa gestione degli errori. Cambia solo la porta d'ingresso.

---

## Modello dati

```prisma
enum Ruolo {
  Admin
  Super_Admin
  Operatore
}

enum Tipo_reparto {
  Ufficio_Logistico
  Ufficio_Commerciale
  Ufficio_Amministrazione
  Ufficio_Informatico
}

model Dipendenti {
  id        Int      @id @default(autoincrement())
  nome      String?
  cognome   String?
  ruolo     Ruolo    @default(Operatore)
  repartoId Int?
  reparto   Reparto? @relation(fields: [repartoId], references: [id])
}

model Reparto {
  id         Int          @id @default(autoincrement())
  reparto    Tipo_reparto @unique
  dipendente Dipendenti[]
}
```

Relazione **uno-a-molti**: un dipendente appartiene a un solo reparto, un
reparto ha molti dipendenti. `@unique` su `reparto` permette di cercarlo per
nome — è ciò che rende possibile `connectOrCreate`.

Con **Prisma 7** il `datasource` non porta più l'`url`: la connessione arriva
dall'adapter, configurato in [`prisma.config.ts`](prisma.config.ts) per i
comandi da terminale e in [`lib/prisma.ts`](lib/prisma.ts) per l'applicazione.

---

## Le regole scritte una volta sola

[`lib/schemas.ts`](lib/schemas.ts) è il file più importante del progetto, e
vale la pena leggerlo per intero.

Contiene gli schemi Zod: descrizioni di com'è fatto un dato valido. Da lì
escono **due cose insieme**, il controllo a tempo di esecuzione e il tipo
TypeScript:

```ts
export const nuovoDipendenteSchema = z.object({
  nome: testoObbligatorio('nome'),
  cognome: testoObbligatorio('cognome'),
  ruolo: z.enum(RUOLI).optional(),
  reparto: z.enum(REPARTI).optional(),
});

export type NuovoDipendente = z.infer<typeof nuovoDipendenteSchema>;
```

L'ultima riga non riscrive il tipo a mano: lo **ricava** dallo schema.
Cambiando una regola, il tipo si aggiorna da solo e il compilatore segnala
tutti i punti da correggere.

Gli schemi sono cinque, e la differenza fra loro è istruttiva:

| Schema | A cosa serve | La particolarità |
|---|---|---|
| `nuovoDipendenteSchema` | creazione | nome e cognome obbligatori |
| `modificaDipendenteSchema` | modifica | tutti facoltativi, ma almeno uno presente |
| `filtriSchema` | ricerca | tutti facoltativi, vuoto = nessun filtro |
| `formDipendenteSchema` | il form | la stringa vuota del menu diventa `null` |
| `idSchema` / `idsSchema` | gli id | `coerce`: l'id arriva come testo e va convertito |

**Perché `formDipendenteSchema` è separato.** Il menu a tendina del reparto,
quando non scegli niente, non manda `null`: manda la stringa vuota. Lo schema
la trasforma, così il resto del codice vede solo `null` e non deve conoscere
questo dettaglio dell'interfaccia.

**La funzione `valida()`** in fondo al file restituisce sempre la stessa forma:

```ts
{ ok: true, dati }   oppure   { ok: false, errore }
```

Un errore alla volta — `esito.error.issues[0]` — perché mostrarne cinque
insieme confonde e basta. Il `?? {}` c'è perché una richiesta può arrivare
senza contenuto: trattandola come oggetto vuoto ottieni "Il nome è
obbligatorio" invece di un generico "Required".

**Il risultato pratico:** lo stesso schema controlla il form nel browser
(tramite `zodResolver`) e la richiesta sul server. I messaggi che leggi
sull'interfaccia sono, parola per parola, quelli che restituisce l'API.

---

## Cosa succede quando apri la pagina

![Apertura di /dipendenti](img/get.png)

```tsx
// app/dipendenti/page.tsx
export const dynamic = 'force-dynamic';

export default async function Pagina() {
  const dipendenti = await prisma.dipendenti.findMany({
    ...CON_REPARTO,
    orderBy: { id: 'asc' },
  });

  return <GestioneDipendenti dipendenti={dipendenti} />;
}
```

Tre righe di lavoro, ma succedono diverse cose che vale la pena esplicitare.

**`async` su un componente.** Questo file gira sul server, quindi può
aspettare il database prima di produrre qualcosa. Il browser riceve la pagina
già piena: nessuna tabella vuota che si riempie dopo, nessun momento di
attesa visibile.

**Per leggere non si passa dalla rete.** Apri gli strumenti di sviluppo,
scheda Network, e ricarica: non c'è nessuna chiamata a `/api/dipendenti`.
La lettura avviene prima che la pagina parta.

**`force-dynamic` non è un dettaglio.** Senza quella riga la pagina verrebbe
preparata una volta sola, in fase di compilazione, e mostrerebbe per sempre i
dipendenti di quel momento. È l'equivalente concettuale dell'array vuoto in
`useEffect`: una riga che decide *quando* i dati vengono letti.

**I dati scendono come props.** `GestioneDipendenti` riceve l'elenco già
pronto e non sa da dove viene. Non c'è nessuno stato `dipendenti`, nessun
`useState`, nessun caricamento da gestire.

---

## Cosa succede quando salvi

Le operazioni di scrittura stanno in
[`app/dipendenti/actions.ts`](app/dipendenti/actions.ts), che comincia così:

```ts
'use server';
```

Quella riga cambia il significato di tutto il file. Le funzioni esportate
possono essere **importate da un componente del browser e chiamate come se
fossero lì**, ma girano sul server:

```tsx
// in GestioneDipendenti.tsx, che è 'use client'
const ok = await esegui(creaDipendente(dati));
```

Non c'è nessuna `fetch` scritta a mano, nessun indirizzo, nessun
`JSON.stringify`, nessun header. Il browser manda una richiesta — quello
resta — ma non sei tu a comporla.

**Il codice non viene scaricato.** `creaDipendente` contiene una chiamata a
Prisma: se finisse nel browser, chiunque potrebbe leggere come si parla al
database. Non ci finisce mai. Nel browser arriva solo un riferimento.

**Ogni azione segue lo stesso schema:**

```ts
export async function creaDipendente(dati: DatiDipendente): Promise<Esito> {
  const esito = valida(nuovoDipendenteSchema, { ... });
  if (!esito.ok) return { ok: false, errore: esito.errore };

  try {
    await prisma.dipendenti.create({ ... });
    aggiornaPagina();
    return { ok: true };
  } catch (errore) {
    return { ok: false, errore: messaggioErrore(errore) };
  }
}
```

Valida, scrive, aggiorna, e in ogni caso restituisce `{ ok }` — mai un'
eccezione che il chiamante deve intercettare.

**`revalidatePath('/dipendenti')` è il passaggio che sorprende.** Dopo una
scrittura, il server rifà la pagina e rimanda la tabella aggiornata insieme
alla risposta. Un viaggio solo: non c'è un secondo giro per rileggere i dati.
Senza quella chiamata, salveresti davvero nel database ma vedresti ancora la
tabella di prima — e sembrerebbe che non sia successo niente.

**Un dettaglio che si vede solo leggendo il codice:** in creazione il reparto
`null` diventa `undefined`, in modifica resta `null`. Non è pignoleria — sono
due cose diverse. `undefined` significa "non toccare il reparto", `null`
significa "toglilo".

---

## Come si vede il confine, in pratica

Vale la pena mettere i due lati uno accanto all'altro.

| | Sul server | Nel browser |
|---|---|---|
| Riconosci un file da | niente in cima | `'use client'` in cima |
| Può usare | `prisma`, variabili d'ambiente, filesystem | `useState`, `onClick`, il DOM |
| Non può usare | `useState`, gli eventi del mouse | il database, i segreti |
| Nel progetto | `page.tsx`, `actions.ts`, `route.ts`, tutto `lib/` tranne gli schemi | i cinque `components/` |

I componenti sono `'use client'` non per capriccio ma perché **si ricordano
qualcosa**: `GestioneDipendenti` tiene chi hai selezionato e quale finestra
hai aperto. Quella memoria è nel browser, e nel browser deve stare.

L'elenco dei dipendenti invece **non è memoria dell'interfaccia**: è un dato
del database, e infatti non è in nessuno `useState`.

---

## API

Base: `http://localhost:3000/api/dipendenti`

| Metodo | Percorso | Descrizione |
|---|---|---|
| GET | `/` | elenco, con filtri opzionali |
| GET | `/:id` | un dipendente |
| POST | `/` | crea |
| PUT | `/:id` | modifica |
| DELETE | `/:id` | elimina uno |
| DELETE | `/` | elimina molti — body `{ "ids": [2,3] }` |

### Filtri

```
GET /api/dipendenti?nome=luc&cognome=ros&ruolo=Admin&reparto=Ufficio_Logistico
```

`nome` e `cognome` cercano per corrispondenza parziale, ignorando maiuscole:
`luc` trova `Luca`. I filtri si combinano. Senza parametri restituisce tutto.
Li costruisce `costruisciWhere()` in
[`lib/dipendenti.service.ts`](lib/dipendenti.service.ts): i campi vuoti non
entrano proprio nella query.

### Corpo delle richieste

```jsonc
// POST — nome e cognome obbligatori, ruolo e reparto facoltativi
{ "nome": "Mario", "cognome": "Rossi", "ruolo": "Operatore", "reparto": "Ufficio_Logistico" }

// PUT — ogni campo facoltativo, ma almeno uno presente
{ "ruolo": "Admin" }
{ "reparto": null }        // scollega il dipendente dal reparto

// DELETE multiplo
{ "ids": [2, 3] }
```

Il reparto si indica con il **nome**, non con l'id: il backend lo cerca e, se
non esiste, lo crea (`connectOrCreate`).

### Risposte

Ogni dipendente include il reparto collegato — è quello che fa `CON_REPARTO`:

```json
{
  "id": 4,
  "nome": "Andrea",
  "cognome": "Langiotti",
  "ruolo": "Super_Admin",
  "repartoId": 2,
  "reparto": { "id": 2, "reparto": "Ufficio_Informatico" }
}
```

### Codici di stato

| Codice | Quando |
|---|---|
| 200 | operazione riuscita |
| 201 | risorsa creata (POST) |
| 400 | input non valido — **colpa del client** |
| 404 | dipendente inesistente |
| 409 | vincolo di chiave esterna (Prisma `P2003`) |
| 500 | errore interno — **colpa del server** |

La traduzione da codice Prisma a numero HTTP sta in un posto solo,
`statoErrore()`. Il dettaglio degli errori 500 finisce nel log del server,
non nella risposta.

---

## Prova con Postman

Due accortezze che fanno perdere tempo se dimenticate:

- il body va su **raw → JSON**, non Text: altrimenti manca l'header
  `Content-Type` e il corpo arriva vuoto
- attenzione agli **a-capo incollati nell'URL**: compaiono come `%0A` e
  producono un 404 che sembra inspiegabile

```
GET     http://localhost:3000/api/dipendenti
POST    http://localhost:3000/api/dipendenti     { "nome": "Mario", "cognome": "Rossi" }
GET     http://localhost:3000/api/dipendenti/1
PUT     http://localhost:3000/api/dipendenti/1   { "ruolo": "Admin" }
DELETE  http://localhost:3000/api/dipendenti/1
DELETE  http://localhost:3000/api/dipendenti     { "ids": [2, 3] }
```

Casi limite da verificare: body vuoto, ruolo inventato, id non numerico, id
inesistente. Devono rispondere `400` o `404`, mai `500`.

Prova poi la stessa cosa dall'interfaccia: il messaggio d'errore che compare
sopra la tabella è identico a quello che ti ha risposto Postman. È la prova
che le regole sono davvero scritte una volta sola.

---

## Diagrammi

I sorgenti sono in [`uml/`](uml/), formato Draw.io: si aprono in VS Code con
l'estensione *Draw.io Integration*, oppure su
[app.diagrams.net](https://app.diagrams.net).

| File | Contenuto |
|---|---|
| `01-architettura` | il quadro d'insieme |
| `02-sequenza-lettura-lista` | cosa succede quando apri la pagina |
| `03-sequenza-creazione` | cosa succede quando crei un dipendente |
| `04-sequenza-modifica` | quando ne modifichi uno |
| `05-sequenza-eliminazione` | quando ne elimini uno |
| `06-sequenza-eliminazione-multipla` | quando ne elimini più di uno |
| `07-sequenza-api-rest` | le stesse cose, ma da Postman |

---

## Note tecniche

**Un solo `PrismaClient`.** In sviluppo il codice viene ricaricato a ogni
salvataggio: senza tenerlo da parte su `globalThis`, ogni ricarica aprirebbe
nuovi collegamenti senza chiudere i vecchi, fino a esaurirli. In produzione la
precauzione non serve, e infatti è dietro un `if` — vedi
[`lib/prisma.ts`](lib/prisma.ts).

**Il 404 sta in due posti diversi.** `findUnique` restituisce `null` — si
controlla con un `if`. `update` e `delete` **lanciano** l'errore `P2025` — si
gestisce nel `catch`. `deleteMany` non lancia: restituisce `{ count: 0 }`, e
va controllato a mano.

**`deleteMany` invece di un ciclo.** Un ciclo di `delete` farebbe N query, e
se una fallisce a metà i record già cancellati restano tali senza modo pulito
di riportare l'esito. `deleteMany` è una query sola.

**I tipi vengono dal database.** `DipendenteConReparto` in
[`lib/tipi.ts`](lib/tipi.ts) è ricavato da `Prisma.DipendentiGetPayload`:
aggiungendo una colonna allo schema, il tipo se ne accorge da solo. Nessun tipo
del dominio è scritto a mano.

**Il service non conosce né pagine né richieste.** Le funzioni in
[`lib/dipendenti.service.ts`](lib/dipendenti.service.ts) ricevono dati e
restituiscono dati. Per questo le usano sia `actions.ts` sia i `route.ts`.

**I componenti non conoscono il database.** Ricevono dati tramite props e
comunicano con callback (`onModifica`, `onElimina`, `onSalva`). Stesso
principio del punto sopra, applicato all'altro lato del confine.

**Il form resta aperto se il salvataggio fallisce.** Piccola scelta di
`GestioneDipendenti`, ma è la differenza fra correggere un campo e riscrivere
tutto da capo.

---

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm run dev` | avvia il gestionale |
| `npm run build` | prepara la versione definitiva |
| `npm start` | avvia la versione compilata |
| `npm run db:up` / `db:down` | accende / spegne il database |
| `npm run db:migrate` | crea una nuova migrazione (in sviluppo) |
| `npm run db:deploy` | applica le migrazioni esistenti |
| `npm run db:seed` | inserisce 5 dipendenti di prova |
| `npm run db:studio` | apre il database in una finestra |

`npm install` esegue anche `prisma generate`, quindi il client è già pronto
dopo l'installazione.

---

## Configurazione

`.env` (parti da [`.env.example`](.env.example))

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5434/mini_erp?schema=public"
```

### Porte

| | |
|---|---|
| PostgreSQL eventualmente già installato sul computer | 5432 |
| Database di questo progetto | 5434 |
| Gestionale | 3000 |

La porta del database non è quella di default apposta: così il container non
entra in conflitto con un PostgreSQL già presente sul sistema.

---

## Stato

Completato: CRUD con validazione condivisa, filtri, relazione
dipendente-reparto, interfaccia con tabella, form, conferme e selezione
multipla, API REST parallele all'interfaccia.

Non implementato: autenticazione, paginazione, ordinamento per colonna, test
automatici, gestione autonoma dei reparti (esistono solo come conseguenza
dell'assegnazione a un dipendente).
