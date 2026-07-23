import type { Prisma } from '@prisma/client';
import { CON_REPARTO } from './dipendenti.service';

// I tipi dei dati che girano nell'applicazione.
// Sono ricavati dallo schema del database invece di essere riscritti a mano:
// se domani aggiungi una colonna, il tipo se ne accorge da solo.

// Un dipendente con il suo reparto gia' incluso: quello che arriva dalla
// lettura della lista ed e' quello che serve alla tabella.
export type DipendenteConReparto = Prisma.DipendentiGetPayload<
    typeof CON_REPARTO
>;

// Il reparto da solo, quando serve senza il dipendente.
export type Reparto = Prisma.RepartoGetPayload<object>;
