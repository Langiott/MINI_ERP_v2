'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import {
    valida,
    idSchema,
    idsSchema,
    nuovoDipendenteSchema,
    modificaDipendenteSchema,
    type DatiDipendente,
    type Esito,
} from '@/lib/schemas';
import { costruisciReparto, messaggioErrore } from '@/lib/dipendenti.service';

// Le operazioni di scrittura sui dipendenti: creare, modificare, eliminare.
//
// La scritta 'use server' in cima vuol dire che queste funzioni girano sul
// server anche quando le chiami da un pulsante. Il browser manda solo la
// richiesta: il codice qui dentro non viene mai scaricato, e il database
// resta irraggiungibile da fuori.

// Dopo ogni modifica la pagina va rifatta, altrimenti resta quella di prima
// e sembra che non sia successo niente.
const aggiornaPagina = () => revalidatePath('/dipendenti');

export async function creaDipendente(dati: DatiDipendente): Promise<Esito> {
    // Il form manda null quando non scegli un reparto, ma in creazione va
    // mandato niente: e' la differenza fra "toglilo" e "non assegnarlo".
    const esito = valida(nuovoDipendenteSchema, {
        ...dati,
        reparto: dati.reparto ?? undefined,
    });

    if (!esito.ok) return { ok: false, errore: esito.errore };

    try {
        await prisma.dipendenti.create({
            data: {
                nome: esito.dati.nome,
                cognome: esito.dati.cognome,
                ruolo: esito.dati.ruolo,
                reparto: costruisciReparto(esito.dati.reparto),
            },
        });

        aggiornaPagina();
        return { ok: true };
    } catch (errore) {
        return { ok: false, errore: messaggioErrore(errore) };
    }
}

export async function modificaDipendente(
    id: number,
    dati: DatiDipendente
): Promise<Esito> {
    const esitoId = valida(idSchema, id);
    if (!esitoId.ok) return { ok: false, errore: esitoId.errore };

    // Qui invece null va tenuto: in modifica significa togliere il reparto.
    const esito = valida(modificaDipendenteSchema, dati);
    if (!esito.ok) return { ok: false, errore: esito.errore };

    try {
        await prisma.dipendenti.update({
            where: { id: esitoId.dati },
            // I campi non mandati restano come sono: Prisma li salta.
            data: {
                nome: esito.dati.nome,
                cognome: esito.dati.cognome,
                ruolo: esito.dati.ruolo,
                reparto: costruisciReparto(esito.dati.reparto),
            },
        });

        aggiornaPagina();
        return { ok: true };
    } catch (errore) {
        return { ok: false, errore: messaggioErrore(errore) };
    }
}

export async function eliminaDipendente(id: number): Promise<Esito> {
    const esitoId = valida(idSchema, id);
    if (!esitoId.ok) return { ok: false, errore: esitoId.errore };

    try {
        await prisma.dipendenti.delete({ where: { id: esitoId.dati } });

        aggiornaPagina();
        return { ok: true };
    } catch (errore) {
        return { ok: false, errore: messaggioErrore(errore) };
    }
}

export async function eliminaDipendenti(ids: number[]): Promise<Esito> {
    const esito = valida(idsSchema, ids);
    if (!esito.ok) return { ok: false, errore: esito.errore };

    try {
        const risultato = await prisma.dipendenti.deleteMany({
            where: { id: { in: esito.dati } },
        });

        // Se non ne ha eliminato nessuno, vuol dire che qualcun altro li
        // aveva gia' tolti: meglio dirlo che far finta di niente.
        if (risultato.count === 0) {
            return { ok: false, errore: 'Nessun dipendente trovato' };
        }

        aggiornaPagina();
        return { ok: true };
    } catch (errore) {
        return { ok: false, errore: messaggioErrore(errore) };
    }
}
