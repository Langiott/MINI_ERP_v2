import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Dice a Prisma dove trovare lo schema e a quale database collegarsi.
// Serve solo ai comandi da terminale (migrazioni, Prisma Studio):
// l'applicazione si collega per conto suo, da lib/prisma.ts.
export default defineConfig({
    schema: './prisma/schema.prisma',
    datasource: {
        url: process.env.DATABASE_URL!,
    },
});
