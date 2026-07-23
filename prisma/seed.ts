import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

// Inserisce qualche dipendente di prova, per avere qualcosa da vedere
// nella tabella. Si lancia con: npm run db:seed
//
// Attenzione: aggiunge, non sostituisce. Lanciandolo due volte ti ritrovi
// gli stessi dipendenti doppi.

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const dipendenti = [
    { nome: 'Mario', cognome: 'Rossi', ruolo: 'Admin', reparto: 'Ufficio_Informatico' },
    { nome: 'Luca', cognome: 'Bianchi', ruolo: 'Operatore', reparto: 'Ufficio_Logistico' },
    { nome: 'Giulia', cognome: 'Verdi', ruolo: 'Super_Admin', reparto: 'Ufficio_Amministrazione' },
    { nome: 'Anna', cognome: 'Neri', ruolo: 'Operatore', reparto: 'Ufficio_Commerciale' },
    // L'ultimo e' senza reparto, per vedere come viene mostrato.
    { nome: 'Paolo', cognome: 'Gialli', ruolo: 'Operatore', reparto: null },
] as const;

async function main() {
    for (const d of dipendenti) {
        await prisma.dipendenti.create({
            data: {
                nome: d.nome,
                cognome: d.cognome,
                ruolo: d.ruolo,
                // Il reparto viene creato la prima volta che serve, poi
                // riusato per gli altri dipendenti.
                reparto: d.reparto
                    ? { connectOrCreate: { where: { reparto: d.reparto }, create: { reparto: d.reparto } } }
                    : undefined,
            },
        });
    }

    const totale = await prisma.dipendenti.count();
    console.log(`Inseriti ${dipendenti.length} dipendenti. Totale in tabella: ${totale}`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
