'use client';

import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, Input, Modal, Select } from 'antd';
import { formDipendenteSchema, RUOLI, REPARTI } from '@/lib/schemas';
import type { DatiDipendente } from '@/lib/schemas';
import type { DipendenteConReparto } from '@/lib/tipi';

// La finestra per creare o modificare un dipendente.
// Serve per tutti e due i casi: se riceve un dipendente lo mette nei campi
// e sta modificando, se non riceve niente parte vuota e sta creando.
//
// I controlli sui campi non sono scritti qui: arrivano dalle stesse regole
// che usa il server, quindi i messaggi che leggi sono gli stessi.

type Props = {
    dipendente: DipendenteConReparto | null;
    onSalva: (dati: DatiDipendente) => Promise<void>;
    onAnnulla: () => void;
};

export default function FormDipendente({ dipendente, onSalva, onAnnulla }: Props) {
    const {
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<DatiDipendente>({
        resolver: zodResolver(formDipendenteSchema),
        // Cosa c'e' nei campi all'apertura: i dati del dipendente se lo
        // stai modificando, campi vuoti se lo stai creando.
        defaultValues: {
            nome: dipendente?.nome ?? '',
            cognome: dipendente?.cognome ?? '',
            ruolo: dipendente?.ruolo ?? 'Operatore',
            reparto: dipendente?.reparto?.reparto ?? null,
        },
    });

    return (
        <Modal
            open
            title={dipendente ? 'Modifica dipendente' : 'Nuovo dipendente'}
            okText="Salva"
            cancelText="Annulla"
            // Mentre salva il pulsante gira, cosi' non lo clicchi due volte.
            confirmLoading={isSubmitting}
            onOk={handleSubmit(onSalva)}
            onCancel={onAnnulla}
        >
            <Form layout="vertical">
                {/* Controller collega i campi di Ant Design al form:
                    da soli non si farebbero leggere. */}
                <Controller
                    name="nome"
                    control={control}
                    render={({ field }) => (
                        <Form.Item
                            label="Nome"
                            validateStatus={errors.nome ? 'error' : undefined}
                            help={errors.nome?.message}
                        >
                            <Input {...field} />
                        </Form.Item>
                    )}
                />

                <Controller
                    name="cognome"
                    control={control}
                    render={({ field }) => (
                        <Form.Item
                            label="Cognome"
                            validateStatus={errors.cognome ? 'error' : undefined}
                            help={errors.cognome?.message}
                        >
                            <Input {...field} />
                        </Form.Item>
                    )}
                />

                <Controller
                    name="ruolo"
                    control={control}
                    render={({ field }) => (
                        <Form.Item label="Ruolo">
                            <Select
                                {...field}
                                options={RUOLI.map((r) => ({ value: r, label: r }))}
                            />
                        </Form.Item>
                    )}
                />

                <Controller
                    name="reparto"
                    control={control}
                    render={({ field }) => (
                        <Form.Item label="Reparto">
                            <Select
                                {...field}
                                // La crocetta serve a togliere il reparto:
                                // il dipendente resta senza.
                                allowClear
                                placeholder="— nessuno —"
                                onChange={(valore) => field.onChange(valore ?? null)}
                                options={REPARTI.map((r) => ({ value: r, label: r }))}
                            />
                        </Form.Item>
                    )}
                />
            </Form>
        </Modal>
    );
}
