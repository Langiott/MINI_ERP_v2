'use client';

import { Button, Flex } from 'antd';

// La barra in cima alla schermata, con il titolo e i pulsanti.
// Come la tabella, avvisa e basta: non sa cosa succede dopo il click.

type Props = {
    numeroSelezionati: number;
    onCrea: () => void;
    onEliminaSelezionati: () => void;
};

export default function BarraDipendenti({
    numeroSelezionati,
    onCrea,
    onEliminaSelezionati,
}: Props) {
    return (
        <Flex align="center" justify="space-between" style={{ marginBottom: 16 }}>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Dipendenti</h2>

            <Flex gap={8}>
                <Button type="primary" onClick={onCrea}>
                    + Crea dipendente
                </Button>

                {/* Il pulsante compare solo quando c'e' qualcosa da
                    eliminare, altrimenti sarebbe un pulsante inutile. */}
                {numeroSelezionati > 0 && (
                    <Button danger onClick={onEliminaSelezionati}>
                        Elimina selezionati ({numeroSelezionati})
                    </Button>
                )}
            </Flex>
        </Flex>
    );
}
