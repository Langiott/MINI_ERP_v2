import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { valida, filtriSchema, idsSchema, nuovoDipendenteSchema } from '@/lib/schemas';
import {
    CON_REPARTO,
    costruisciReparto,
    costruisciWhere,
    messaggioErrore,
    statoErrore,
} from '@/lib/dipendenti.service';

// Le API dell'indirizzo /api/dipendenti, per Postman o per altri programmi
// che devono leggere e scrivere i dipendenti da fuori.
//
// La schermata del gestionale non passa di qui: usa le funzioni in
// actions.ts, che sono piu' dirette. Le regole pero' sono le stesse,
// perche' entrambi usano gli stessi controlli e le stesse funzioni.
//
// In questo file ci sono le operazioni sull'elenco. Quelle su un singolo
// dipendente stanno nella cartella [id].

// Legge l'elenco. Si puo' restringere con nome, cognome, ruolo, reparto.
export async function GET(richiesta: Request) {
    try {
        const parametri = Object.fromEntries(
            new URL(richiesta.url).searchParams
        );

        const esito = valida(filtriSchema, parametri);
        if (!esito.ok) {
            return NextResponse.json({ error: esito.errore }, { status: 400 });
        }

        const dipendenti = await prisma.dipendenti.findMany({
            where: costruisciWhere(esito.dati),
            ...CON_REPARTO,
            orderBy: { id: 'asc' },
        });

        return NextResponse.json(dipendenti);
    } catch (errore) {
        return NextResponse.json(
            { error: messaggioErrore(errore) },
            { status: statoErrore(errore) }
        );
    }
}

// Crea un dipendente. Servono nome e cognome; ruolo e reparto facoltativi.
export async function POST(richiesta: Request) {
    try {
        // Se la richiesta arriva senza contenuto la lettura fallisce.
        // Non e' un guasto: e' una richiesta scritta male, e il controllo
        // qui sotto risponde con il messaggio giusto.
        const body = await richiesta.json().catch(() => undefined);

        const esito = valida(nuovoDipendenteSchema, body);
        if (!esito.ok) {
            return NextResponse.json({ error: esito.errore }, { status: 400 });
        }

        const dipendente = await prisma.dipendenti.create({
            data: {
                nome: esito.dati.nome,
                cognome: esito.dati.cognome,
                ruolo: esito.dati.ruolo,
                reparto: costruisciReparto(esito.dati.reparto),
            },
            ...CON_REPARTO,
        });

        return NextResponse.json(dipendente, { status: 201 });
    } catch (errore) {
        return NextResponse.json(
            { error: messaggioErrore(errore) },
            { status: statoErrore(errore) }
        );
    }
}

// Elimina piu' dipendenti insieme. Nel corpo della richiesta va la lista
// dei numeri: { "ids": [3, 7, 12] }
export async function DELETE(richiesta: Request) {
    try {
        const body = await richiesta.json().catch(() => undefined);

        const esito = valida(idsSchema, body?.ids);
        if (!esito.ok) {
            return NextResponse.json({ error: esito.errore }, { status: 400 });
        }

        const risultato = await prisma.dipendenti.deleteMany({
            where: { id: { in: esito.dati } },
        });

        // Nessuno eliminato vuol dire che quei dipendenti non c'erano.
        if (risultato.count === 0) {
            return NextResponse.json(
                { error: 'Nessun dipendente trovato' },
                { status: 404 }
            );
        }

        return NextResponse.json({ eliminati: risultato.count });
    } catch (errore) {
        return NextResponse.json(
            { error: messaggioErrore(errore) },
            { status: statoErrore(errore) }
        );
    }
}
