'use client';

import { Modal } from 'antd';

// La finestra che chiede conferma prima di eliminare.
// Non elimina niente da sola: avvisa chi la usa e lui decide.
// La stessa finestra serve sia per un dipendente solo sia per un gruppo:
// cambia solo il messaggio.

type Props = {
    messaggio: string;
    onConferma: () => void;
    onAnnulla: () => void;
};

export default function ConfermaElimina({
    messaggio,
    onConferma,
    onAnnulla,
}: Props) {
    return (
        <Modal
            open
            title="Confermi l'eliminazione?"
            okText="Elimina"
            cancelText="Annulla"
            okButtonProps={{ danger: true }}
            onOk={onConferma}
            onCancel={onAnnulla}
        >
            <p>{messaggio}</p>
            <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>
                L&apos;operazione non e&apos; reversibile.
            </p>
        </Modal>
    );
}
