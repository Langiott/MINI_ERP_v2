import { redirect } from 'next/navigation';

// La pagina iniziale non mostra niente: manda direttamente all'elenco dei
// dipendenti, che per ora e' l'unica schermata del gestionale.
export default function Home() {
    redirect('/dipendenti');
}
