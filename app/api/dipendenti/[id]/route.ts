import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { valida, idSchema, modificaDipendenteSchema } from '@/lib/schemas';
import {
    CON_REPARTO,
    costruisciReparto,
    messaggioErrore,
    statoErrore,
} from '@/lib/dipendenti.service';

// Le API di un singolo dipendente: /api/dipendenti/7
//
// Le parentesi quadre nel nome della cartella dicono che quel pezzo
// dell'indirizzo cambia: e' il numero del dipendente, e arriva qui dentro
// dentro params.

type Contesto = { params: Promise<{ id: string }> };

// Legge un dipendente.
export async function GET(_richiesta: Request, { params }: Contesto) {
    try {
        const { id } = await params;

        const esito = valida(idSchema, id);
        if (!esito.ok) {
            return NextResponse.json({ error: esito.errore }, { status: 400 });
        }

        const dipendente = await prisma.dipendenti.findUnique({
            where: { id: esito.dati },
            ...CON_REPARTO,
        });

        // Se non c'e', la ricerca non da' errore: restituisce niente.
        // Quindi il "non trovato" va scritto a mano.
        if (!dipendente) {
            return NextResponse.json(
                { error: 'Dipendente non trovato' },
                { status: 404 }
            );
        }

        return NextResponse.json(dipendente);
    } catch (errore) {
        return NextResponse.json(
            { error: messaggioErrore(errore) },
            { status: statoErrore(errore) }
        );
    }
}

// Modifica un dipendente. Basta mandare i campi da cambiare, gli altri
// restano come sono.
export async function PUT(richiesta: Request, { params }: Contesto) {
    try {
        const { id } = await params;

        const esitoId = valida(idSchema, id);
        if (!esitoId.ok) {
            return NextResponse.json({ error: esitoId.errore }, { status: 400 });
        }

        const body = await richiesta.json().catch(() => undefined);

        const esito = valida(modificaDipendenteSchema, body);
        if (!esito.ok) {
            return NextResponse.json({ error: esito.errore }, { status: 400 });
        }

        const dipendente = await prisma.dipendenti.update({
            where: { id: esitoId.dati },
            data: {
                nome: esito.dati.nome,
                cognome: esito.dati.cognome,
                ruolo: esito.dati.ruolo,
                reparto: costruisciReparto(esito.dati.reparto),
            },
            ...CON_REPARTO,
        });

        return NextResponse.json(dipendente);
    } catch (errore) {
        // Qui il "non trovato" arriva da solo: modificare un dipendente
        // che non esiste e' un errore, e viene riconosciuto dal codice.
        return NextResponse.json(
            { error: messaggioErrore(errore) },
            { status: statoErrore(errore) }
        );
    }
}

// Elimina un dipendente.
export async function DELETE(_richiesta: Request, { params }: Contesto) {
    try {
        const { id } = await params;

        const esito = valida(idSchema, id);
        if (!esito.ok) {
            return NextResponse.json({ error: esito.errore }, { status: 400 });
        }

        const dipendente = await prisma.dipendenti.delete({
            where: { id: esito.dati },
        });

        return NextResponse.json(dipendente);
    } catch (errore) {
        return NextResponse.json(
            { error: messaggioErrore(errore) },
            { status: statoErrore(errore) }
        );
    }
}
