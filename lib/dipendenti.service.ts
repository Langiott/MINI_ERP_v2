import type { Prisma } from '@prisma/client';
import type { Filtri, TipoReparto } from './schemas';

// Funzioni di appoggio per le operazioni sui dipendenti.
// Non sanno niente di pagine ne' di richieste: ricevono dati e restituiscono
// dati, cosi' si possono usare dappertutto e provare da sole.

// Il reparto arriva come nome ("Ufficio_Logistico"), ma Prisma vuole sapere
// cosa farne. I tre casi:
//   niente          il reparto non si tocca
//   null            il dipendente resta senza reparto
//   un nome         il dipendente viene assegnato a quel reparto, che
//                   viene creato se non esiste ancora
export const costruisciReparto = (
    reparto: TipoReparto | null | undefined
): Prisma.RepartoUpdateOneWithoutDipendenteNestedInput | undefined => {
    if (reparto === undefined) return undefined;
    if (reparto === null) return { disconnect: true };

    return {
        connectOrCreate: {
            where: { reparto },
            create: { reparto },
        },
    };
};

// Costruisce le condizioni di ricerca dai filtri. I filtri lasciati vuoti
// non entrano, quindi una ricerca senza filtri restituisce tutti.
// Su nome e cognome la ricerca e' parziale e ignora maiuscole e minuscole:
// cercando "mar" trovi anche "Mario".
export const costruisciWhere = (filtri: Filtri): Prisma.DipendentiWhereInput => {
    const where: Prisma.DipendentiWhereInput = {};

    if (filtri.nome) where.nome = { contains: filtri.nome, mode: 'insensitive' };
    if (filtri.cognome) where.cognome = { contains: filtri.cognome, mode: 'insensitive' };
    if (filtri.ruolo) where.ruolo = filtri.ruolo;
    if (filtri.reparto) where.reparto = { reparto: filtri.reparto };

    return where;
};

// Il dipendente da solo non porta il nome del reparto, solo il suo numero.
// Con questo se lo porta dietro, cosi' la tabella puo' mostrarlo.
export const CON_REPARTO = { include: { reparto: true } } as const;

// Prisma segnala i problemi con dei codici. Questi due capitano davvero:
//   P2025  hai chiesto un dipendente che non c'e' (magari appena eliminato)
//   P2003  il dipendente e' agganciato ad altri dati e non si puo' togliere
// Tutto il resto e' un guasto vero, e va scritto nei log del server invece
// di finire sullo schermo dell'utente.
export const messaggioErrore = (errore: unknown): string => {
    const codice = (errore as { code?: string })?.code;

    if (codice === 'P2025') return 'Dipendente non trovato';
    if (codice === 'P2003') return 'Il dipendente e\' collegato ad altri dati';

    console.error(errore);
    return 'Errore interno del server';
};

// Gli stessi due casi, tradotti nei numeri che si aspetta chi chiama
// le API da fuori (Postman, un altro programma).
export const statoErrore = (errore: unknown): number => {
    const codice = (errore as { code?: string })?.code;

    if (codice === 'P2025') return 404;
    if (codice === 'P2003') return 409;

    return 500;
};
