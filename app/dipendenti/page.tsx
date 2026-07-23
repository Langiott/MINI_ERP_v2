import { prisma } from '@/lib/prisma';
import { CON_REPARTO } from '@/lib/dipendenti.service';
import GestioneDipendenti from './components/GestioneDipendenti';

// La schermata dei dipendenti, all'indirizzo /dipendenti.
//
// Questo file gira sul server: legge il database e manda al browser la
// pagina gia' compilata. Nessuna attesa, nessuna tabella vuota che si
// riempie dopo, e il browser non sa nemmeno che esiste un database.

// Senza questa riga la pagina verrebbe preparata una volta sola, quando
// il programma viene compilato, e mostrerebbe per sempre i dipendenti di
// quel momento. Cosi' invece si rilegge a ogni visita.
export const dynamic = 'force-dynamic';

export default async function Pagina() {
    const dipendenti = await prisma.dipendenti.findMany({
        ...CON_REPARTO,
        orderBy: { id: 'asc' },
    });

    return <GestioneDipendenti dipendenti={dipendenti} />;
}
