import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

// Il collegamento al database, usato da tutta l'applicazione.

const creaClient = () => {
    const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
    return new PrismaClient({ adapter });
};

// Durante lo sviluppo il codice viene ricaricato a ogni salvataggio.
// Senza tenerlo da parte, ogni ricarica aprirebbe nuovi collegamenti al
// database senza chiudere i vecchi, fino a esaurirli. In produzione non
// serve, perche' il programma parte una volta sola.
const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? creaClient();

if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prisma;
}
