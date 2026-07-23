# Mini ERP v2

Gestionale dipendenti. Stesse funzioni della v1, strumenti diversi.

![La schermata dei dipendenti](img/tabella.png)

## Avvio

```bash
npm install
docker compose up -d        # PostgreSQL sulla 5434
npx prisma migrate deploy   # crea le tabelle
npm run db:seed             # 5 dipendenti di prova (facoltativo)
npm run dev                 # apri localhost:3000
```

---

## I nomi dei file: perché sono quelli

In Next.js **il nome del file dice a cosa serve, la cartella dice dove sta**.
Sono nomi obbligatori: rinominandoli, l'applicazione smette di funzionare.

| Nome | Significa |
|---|---|
| `page.tsx` | la schermata di questa cartella |
| `route.ts` | le API di questa cartella |
| `layout.tsx` | la cornice attorno alle schermate |
| `actions.ts` | le operazioni di scrittura (nome libero, non obbligatorio) |
| `[id]` | pezzo di indirizzo che cambia — è lo `:id` di Express |

Quindi la stessa parola compare più volte, ma in cartelle diverse:

| File | Indirizzo che serve |
|---|---|
| `app/page.tsx` | `/` |
| `app/dipendenti/page.tsx` | `/dipendenti` |
| `app/api/dipendenti/route.ts` | `/api/dipendenti` |
| `app/api/dipendenti/[id]/route.ts` | `/api/dipendenti/7` |

**Nella v1** l'indirizzo lo dichiaravi tu in `dipendenti.routes.js`.
**Qui** lo dichiara la struttura delle cartelle: `app/api/dipendenti/[id]/`
significa già `/api/dipendenti/:id`, senza scriverlo da nessuna parte.

Se nell'editor ti ritrovi due schede chiamate `route.ts`, guarda la cartella:
quella dentro `[id]` è il singolo dipendente, l'altra è l'elenco.

---

## Struttura

```
MINI_ERP_V2/
├── docker-compose.yml          PostgreSQL, porta 5434
├── prisma.config.ts            connessione per i comandi da terminale
├── prisma/
│   ├── schema.prisma           le tabelle
│   ├── migrations/             la storia delle modifiche alle tabelle
│   └── seed.ts                 dipendenti di prova
│
├── lib/                        il codice condiviso
│   ├── prisma.ts               collegamento al database
│   ├── schemas.ts              le regole di validazione
│   ├── dipendenti.service.ts   funzioni di appoggio
│   └── tipi.ts                 i tipi dei dati
│
└── app/
    ├── layout.tsx              cornice comune
    ├── page.tsx                pagina iniziale, manda a /dipendenti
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
    └── api/dipendenti/         LE API, per Postman
        ├── route.ts            elenco: GET, POST, DELETE multiplo
        └── [id]/route.ts       singolo: GET, PUT, DELETE
```

---

## Dove gira il codice

![Architettura](img/architettura.png)

Non ci sono le cartelle `backend/` e `frontend/`: c'è **un processo solo**,
sulla porta 3000. La separazione però esiste, e passa per i file.

Un file gira **sul server** salvo diversa indicazione. Gira **anche nel
browser** se ha `'use client'` scritto in cima — cosa che serve quando ci
sono pulsanti da cliccare o campi da compilare.

Il confine è controllato: se provi a usare il database dentro un file
`'use client'`, il programma **non compila**. Nella v1 niente lo impediva,
e l'errore si vedeva solo a cose fatte.

| Sul server | Anche nel browser |
|---|---|
| `lib/prisma.ts` | `components/GestioneDipendenti.tsx` |
| `lib/dipendenti.service.ts` | `components/BarraDipendenti.tsx` |
| `app/dipendenti/page.tsx` | `components/TabellaDipendenti.tsx` |
| `app/dipendenti/actions.ts` | `components/FormDipendente.tsx` |
| `app/api/dipendenti/route.ts` | `components/ConfermaElimina.tsx` |

`lib/schemas.ts` e `lib/tipi.ts` girano in tutti e due i posti: sono le
regole e i tipi, e servono a entrambi.

---

## Dov'è finito il controller

Nella v1 le sei operazioni stavano in `dipendenti.controller.js`.
Qui sono in due file, perché ci sono due strade per arrivare al database.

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
```

| v1 — `dipendenti.controller.js` | v2 |
|---|---|
| `getAllDipendenti` | `dipendenti/page.tsx` e `api/dipendenti/route.ts` → `GET` |
| `getDipendente` | `api/dipendenti/[id]/route.ts` → `GET` |
| `postDipendente` | `actions.ts` → `creaDipendente` e `route.ts` → `POST` |
| `updateDipendente` | `actions.ts` → `modificaDipendente` e `[id]/route.ts` → `PUT` |
| `deleteDipendente` | `actions.ts` → `eliminaDipendente` e `[id]/route.ts` → `DELETE` |
| `deleteDipendenti` | `actions.ts` → `eliminaDipendenti` e `route.ts` → `DELETE` |

La schermata non usa le API: chiama direttamente le funzioni di `actions.ts`.
Le API restano per Postman e per eventuali altri programmi.

---

## Mappa completa v1 → v2

**Backend**

| v1 | v2 |
|---|---|
| `src/config/prisma.js` | `lib/prisma.ts` |
| `src/services/dipendenti.service.js` — i controlli | `lib/schemas.ts` |
| `src/services/dipendenti.service.js` — `costruisciReparto` | `lib/dipendenti.service.ts` |
| `src/controllers/dipendenti.controller.js` | `actions.ts` + `api/dipendenti/` |
| `src/routes/` | non serve più: la cartella è l'indirizzo |
| `src/app.js`, `src/server.js` | non servono più: lo fa Next.js |
| `src/middlewares/errorHandler.js` | `messaggioErrore()`, `statoErrore()` |

**Frontend**

| v1 | v2 |
|---|---|
| `pages/DipendentiPage.tsx` | `dipendenti/page.tsx` + `GestioneDipendenti.tsx` |
| `hooks/useDipendenti.ts` | `actions.ts` per le scritture, la pagina per le letture |
| `api/dipendenti.api.ts`, `api/client.ts` | non servono più: niente chiamate di rete |
| `types/dipendenti.types.ts` | `lib/schemas.ts` + `lib/tipi.ts` |
| `components/TabellaDipendenti.tsx` | uguale, in `dipendenti/components/` |
| `components/BarraDipendenti.tsx` | uguale |
| `components/FormDipendente.tsx` | uguale |
| `components/ConfermaElimina.tsx` | uguale |
| `components/Dialogo.tsx` | non serve più: lo fa la finestra di Ant Design |
| `index.css` — 233 righe | `globals.css` — 9 righe |

---

## Cosa cambia davvero

**Per leggere non si passa più dalla rete.** `dipendenti/page.tsx` legge il
database e manda al browser la pagina già pronta. Apri gli strumenti di
sviluppo, scheda Network: non c'è nessuna chiamata a `/api/dipendenti`.

![Apertura di /dipendenti](img/get.png)

Nella v1 questa sequenza era il doppio: prima arrivava una pagina vuota, poi
il browser chiedeva i dati con una `fetch`, e solo dopo la tabella si
riempiva. Qui la pagina parte già piena.

**I controlli sono scritti una volta.** `lib/schemas.ts` prende il posto sia
delle 125 righe di controlli del service, sia dei tipi riscritti a mano nel
frontend. Il server e il form usano le stesse regole, quindi i messaggi che
leggi sono gli stessi.

**Dopo una modifica la pagina si aggiorna da sola.** Nella v1 servivano due
viaggi: uno per salvare, uno per rileggere. Qui il server rimanda la pagina
aggiornata insieme alla risposta.

**Cosa è rimasto uguale.** Lo schema del database, le migrazioni, la
creazione automatica del reparto, i filtri di ricerca, la traduzione degli
errori in 404 e 409, e i nomi di tutti i componenti.

---

## API

| Metodo | Indirizzo | Corpo della richiesta |
|---|---|---|
| GET | `/api/dipendenti?nome=&cognome=&ruolo=&reparto=` | |
| GET | `/api/dipendenti/:id` | |
| POST | `/api/dipendenti` | `{ nome, cognome, ruolo?, reparto? }` |
| PUT | `/api/dipendenti/:id` | `{ nome?, cognome?, ruolo?, reparto? }` |
| DELETE | `/api/dipendenti/:id` | |
| DELETE | `/api/dipendenti` | `{ ids: [3, 7] }` |

Risposte: **400** dati sbagliati, **404** non trovato, **409** dipendente
collegato ad altri dati, **500** guasto del server.

---

## Diagrammi

I disegni stanno in `uml/`. Si aprono con l'estensione Draw.io Integration di
VS Code, oppure su [draw.io](https://app.diagrams.net).

| File | Cosa mostra |
|---|---|
| `01-architettura` | il quadro d'insieme |
| `02-sequenza-lettura-lista` | cosa succede quando apri la pagina |
| `03-sequenza-creazione` | cosa succede quando crei un dipendente |
| `04-sequenza-modifica` | quando ne modifichi uno |
| `05-sequenza-eliminazione` | quando ne elimini uno |
| `06-sequenza-eliminazione-multipla` | quando ne elimini più di uno |
| `07-sequenza-api-rest` | le stesse cose, ma da Postman |

**I colori** sono gli stessi della v1:

- **giallo** — decide cosa fare
- **verde** — riceve le richieste
- **rosso** — i dati e il database
- **grigio** — funzioni di appoggio
- **arancio** — il passaggio fra server e browser
- **viola** — le regole condivise (è l'unico colore nuovo)

**Il disegno 2 è quello che cambia di più.** Nella v1 il browser doveva
chiedere i dati al server. Qui il server li ha già letti prima di mandare la
pagina. In fondo al disegno c'è il confronto fra le due versioni.

Per salvare un disegno come immagine: aprilo, poi **File → Esporta come →
PNG**, e mettilo in `img/`.

---

## Comandi

| | |
|---|---|
| `npm run dev` | avvia il gestionale |
| `npm run build` | prepara la versione definitiva |
| `npm run db:up` / `db:down` | accende / spegne il database |
| `npm run db:deploy` | applica le modifiche alle tabelle |
| `npm run db:seed` | inserisce 5 dipendenti di prova |
| `npm run db:studio` | apre il database in una finestra |

## Porte

| | |
|---|---|
| PostgreSQL già installato sul computer | 5432 |
| Database della v1 | 5433 |
| Database della v2 | 5434 |
| Gestionale | 3000 |
