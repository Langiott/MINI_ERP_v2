import { z } from 'zod';

// Le regole di validazione dei dipendenti, scritte una volta sola.
// Le usano sia il server, quando salva, sia il form, quando controlla
// quello che scrivi: stessi controlli e stessi messaggi in entrambi i posti.

// I valori ammessi per ruolo e reparto. Devono restare uguali agli enum
// dello schema Prisma, altrimenti il database rifiuta il salvataggio.
export const RUOLI = ['Admin', 'Super_Admin', 'Operatore'] as const;

export const REPARTI = [
    'Ufficio_Logistico',
    'Ufficio_Commerciale',
    'Ufficio_Amministrazione',
    'Ufficio_Informatico',
] as const;

export type Ruolo = (typeof RUOLI)[number];
export type TipoReparto = (typeof REPARTI)[number];

// Un id valido e' un numero intero maggiore di zero. Arriva sempre come
// stringa (dall'indirizzo o da un form), quindi va prima convertito.
export const idSchema = z.coerce
    .number({ invalid_type_error: 'Id non valido' })
    .int('Id non valido')
    .positive('Id non valido');

// Per l'eliminazione multipla: serve almeno un id, altrimenti non c'e'
// niente da eliminare.
export const idsSchema = z
    .array(idSchema)
    .nonempty('Serve un array "ids" non vuoto');

// Se il campo manca del tutto, Zod risponde "Required" in inglese, perche'
// il controllo sulla lunghezza non arriva nemmeno a scattare. Con
// required_error il messaggio resta in italiano anche in quel caso.
const testoObbligatorio = (campo: string) =>
    z
        .string({
            required_error: `Il ${campo} e' obbligatorio`,
            invalid_type_error: `Il ${campo} e' obbligatorio`,
        })
        .trim()
        .min(1, `Il ${campo} e' obbligatorio`);

// Per creare un dipendente servono nome e cognome. Ruolo e reparto si
// possono lasciare stare: senza ruolo il database mette Operatore, senza
// reparto il dipendente resta non assegnato.
export const nuovoDipendenteSchema = z.object({
    nome: testoObbligatorio('nome'),
    cognome: testoObbligatorio('cognome'),
    ruolo: z.enum(RUOLI, {
        errorMap: () => ({ message: `Ruolo non valido. Ammessi: ${RUOLI.join(', ')}` }),
    }).optional(),
    reparto: z.enum(REPARTI, {
        errorMap: () => ({ message: `Reparto non valido. Ammessi: ${REPARTI.join(', ')}` }),
    }).optional(),
});

// Per modificare, ogni campo e' facoltativo: cambi solo quello che vuoi.
// Ma almeno un campo deve arrivare, altrimenti la richiesta non ha senso
// ed e' meglio dirlo invece di fare un salvataggio a vuoto.
// Sul reparto null e' un valore accettato: vuol dire toglierlo.
export const modificaDipendenteSchema = z
    .object({
        nome: z.string().trim().min(1, 'Il nome non puo\' essere vuoto').optional(),
        cognome: z.string().trim().min(1, 'Il cognome non puo\' essere vuoto').optional(),
        ruolo: z.enum(RUOLI, {
            errorMap: () => ({ message: `Ruolo non valido. Ammessi: ${RUOLI.join(', ')}` }),
        }).optional(),
        reparto: z
            .enum(REPARTI, {
                errorMap: () => ({ message: `Reparto non valido. Ammessi: ${REPARTI.join(', ')}` }),
            })
            .nullable()
            .optional(),
    })
    .refine(
        (dati) => Object.values(dati).some((valore) => valore !== undefined),
        { message: 'Nessun campo da aggiornare' }
    );

// I filtri della lista. Sono tutti facoltativi: quelli lasciati vuoti
// non restringono la ricerca.
export const filtriSchema = z.object({
    nome: z.string().trim().optional(),
    cognome: z.string().trim().optional(),
    ruolo: z.enum(RUOLI).optional(),
    reparto: z.enum(REPARTI).optional(),
});

// Quello che manda il form. Differenza rispetto agli altri: il menu a
// tendina del reparto, quando non scegli niente, manda una stringa vuota.
// Qui diventa null, che e' il modo di dire "nessun reparto".
export const formDipendenteSchema = z.object({
    nome: testoObbligatorio('nome'),
    cognome: testoObbligatorio('cognome'),
    ruolo: z.enum(RUOLI),
    reparto: z
        .union([z.enum(REPARTI), z.literal(''), z.null()])
        .transform((valore) => (valore === '' ? null : valore)),
});

// I tipi vengono ricavati dagli schemi qui sopra invece di essere scritti
// a mano: cambiando una regola, il tipo si aggiorna da solo.
export type NuovoDipendente = z.infer<typeof nuovoDipendenteSchema>;
export type ModificaDipendente = z.infer<typeof modificaDipendenteSchema>;
export type Filtri = z.infer<typeof filtriSchema>;
export type DatiDipendente = z.infer<typeof formDipendenteSchema>;

// Come va a finire un salvataggio: o e' andato, o c'e' un messaggio da
// mostrare all'utente.
export type Esito = { ok: true } | { ok: false; errore: string };

export type Validato<T> =
    | { ok: true; dati: T }
    | { ok: false; errore: string };

// Controlla dei dati e restituisce o i dati puliti, o il primo errore
// trovato. Serve per non ripetere ovunque la stessa struttura di controllo.
//
// Il `?? {}` c'e' perche' una richiesta puo' arrivare senza contenuto:
// trattandola come un oggetto vuoto si ottiene "Il nome e' obbligatorio"
// invece di un generico "Required".
export const valida = <T>(
    schema: z.ZodType<T>,
    valore: unknown
): Validato<T> => {
    const esito = schema.safeParse(valore ?? {});

    if (!esito.success) {
        // Un errore alla volta: mostrarne cinque insieme confonde e basta.
        return { ok: false, errore: esito.error.issues[0].message };
    }

    return { ok: true, dati: esito.data };
};
