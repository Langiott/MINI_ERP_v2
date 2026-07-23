'use client';

import { Button, Space, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { DipendenteConReparto } from '@/lib/tipi';

// La tabella dei dipendenti.
// Disegna e basta: non parla con il server e non decide niente. Riceve la
// lista da mostrare e avvisa chi la usa quando qualcuno clicca.

type Props = {
    dipendenti: DipendenteConReparto[];
    selezionati: number[];
    onCambiaSelezione: (ids: number[]) => void;
    onModifica: (d: DipendenteConReparto) => void;
    onElimina: (d: DipendenteConReparto) => void;
};

export default function TabellaDipendenti({
    dipendenti,
    selezionati,
    onCambiaSelezione,
    onModifica,
    onElimina,
}: Props) {
    // Le colonne: quale campo mostrare e come.
    const colonne: ColumnsType<DipendenteConReparto> = [
        {
            title: 'ID',
            dataIndex: 'id',
            width: 70,
        },
        {
            title: 'Nome',
            dataIndex: 'nome',
            // Nome e cognome possono essere vuoti nel database: in quel
            // caso si mostra un trattino invece di una cella vuota.
            render: (nome: string | null) => nome ?? '—',
        },
        {
            title: 'Cognome',
            dataIndex: 'cognome',
            render: (cognome: string | null) => cognome ?? '—',
        },
        {
            title: 'Ruolo',
            dataIndex: 'ruolo',
            render: (ruolo: string) => <Tag>{ruolo}</Tag>,
        },
        {
            title: 'Reparto',
            dataIndex: ['reparto', 'reparto'],
            // Un dipendente puo' non avere reparto.
            render: (reparto: string | undefined) => reparto ?? '—',
        },
        {
            title: 'Azioni',
            key: 'azioni',
            width: 170,
            render: (_, dipendente) => (
                <Space size="small">
                    {/* La freccia serve: senza, la funzione partirebbe
                        subito invece che al momento del click. */}
                    <Button size="small" onClick={() => onModifica(dipendente)}>
                        Modifica
                    </Button>
                    <Button size="small" danger onClick={() => onElimina(dipendente)}>
                        Elimina
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <Table
            rowKey="id"
            columns={colonne}
            dataSource={dipendenti}
            pagination={false}
            // Le caselle di selezione, quella in testata per prenderli
            // tutti e il segno intermedio quando ne scegli solo alcuni.
            rowSelection={{
                selectedRowKeys: selezionati,
                onChange: (chiavi) => onCambiaSelezione(chiavi as number[]),
            }}
            locale={{ emptyText: 'Nessun dipendente' }}
        />
    );
}
