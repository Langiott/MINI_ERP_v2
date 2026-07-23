'use client';

import { useState } from 'react';
import { Alert } from 'antd';
import BarraDipendenti from './BarraDipendenti';
import ConfermaElimina from './ConfermaElimina';
import FormDipendente from './FormDipendente';
import TabellaDipendenti from './TabellaDipendenti';
import {
    creaDipendente,
    eliminaDipendente,
    eliminaDipendenti,
    modificaDipendente,
} from '../actions';
import type { DatiDipendente } from '@/lib/schemas';
import type { DipendenteConReparto } from '@/lib/tipi';

// Tiene insieme i quattro pezzi della schermata e si ricorda cosa sta
// facendo l'utente: chi ha selezionato, quale finestra ha aperto.
//
// L'elenco dei dipendenti non e' qui dentro: arriva gia' pronto dalla
// pagina, e dopo ogni modifica il server lo rimanda aggiornato da solo.

type Props = {
    dipendenti: DipendenteConReparto[];
};

export default function GestioneDipendenti({ dipendenti }: Props) {
    const [errore, setErrore] = useState<string | null>(null);
    const [selezionati, setSelezionati] = useState<number[]>([]);
    const [formAperto, setFormAperto] = useState(false);
    const [inModifica, setInModifica] = useState<DipendenteConReparto | null>(null);
    const [daEliminare, setDaEliminare] = useState<DipendenteConReparto | null>(null);
    const [eliminazioneMultiplaAperta, setEliminazioneMultiplaAperta] = useState(false);

    // Ogni operazione puo' riuscire o fallire. Questa mostra l'eventuale
    // messaggio di errore e dice com'e' andata, cosi' le funzioni qui
    // sotto restano corte.
    const esegui = async (azione: Promise<{ ok: boolean; errore?: string }>) => {
        const esito = await azione;
        setErrore(esito.ok ? null : (esito.errore ?? 'Errore'));
        return esito.ok;
    };

    const apriCreazione = () => {
        setInModifica(null);
        setFormAperto(true);
    };

    const apriModifica = (dipendente: DipendenteConReparto) => {
        setInModifica(dipendente);
        setFormAperto(true);
    };

    const chiudiForm = () => {
        setFormAperto(false);
        setInModifica(null);
    };

    // Lo stesso form serve sia a creare sia a modificare: cambia solo in
    // base a come e' stato aperto.
    const salva = async (dati: DatiDipendente) => {
        const ok = await esegui(
            inModifica
                ? modificaDipendente(inModifica.id, dati)
                : creaDipendente(dati)
        );

        // Se qualcosa non va il form resta aperto, cosi' puoi correggere
        // senza riscrivere tutto da capo.
        if (ok) chiudiForm();
    };

    const confermaEliminaUno = async () => {
        if (!daEliminare) return;

        await esegui(eliminaDipendente(daEliminare.id));
        setDaEliminare(null);
    };

    const confermaEliminaMolti = async () => {
        const ok = await esegui(eliminaDipendenti(selezionati));

        if (ok) setSelezionati([]);
        setEliminazioneMultiplaAperta(false);
    };

    return (
        <div style={{ background: '#fff', padding: 24, borderRadius: 10 }}>
            <BarraDipendenti
                numeroSelezionati={selezionati.length}
                onCrea={apriCreazione}
                onEliminaSelezionati={() => setEliminazioneMultiplaAperta(true)}
            />

            {errore && (
                <Alert
                    type="error"
                    message={errore}
                    closable
                    onClose={() => setErrore(null)}
                    style={{ marginBottom: 16 }}
                />
            )}

            <TabellaDipendenti
                dipendenti={dipendenti}
                selezionati={selezionati}
                onCambiaSelezione={setSelezionati}
                onModifica={apriModifica}
                onElimina={setDaEliminare}
            />

            {formAperto && (
                <FormDipendente
                    dipendente={inModifica}
                    onSalva={salva}
                    onAnnulla={chiudiForm}
                />
            )}

            {daEliminare && (
                <ConfermaElimina
                    messaggio={`Stai per eliminare ${daEliminare.nome ?? ''} ${
                        daEliminare.cognome ?? ''
                    }.`}
                    onConferma={confermaEliminaUno}
                    onAnnulla={() => setDaEliminare(null)}
                />
            )}

            {eliminazioneMultiplaAperta && (
                <ConfermaElimina
                    messaggio={`Stai per eliminare ${selezionati.length} dipendenti.`}
                    onConferma={confermaEliminaMolti}
                    onAnnulla={() => setEliminazioneMultiplaAperta(false)}
                />
            )}
        </div>
    );
}
