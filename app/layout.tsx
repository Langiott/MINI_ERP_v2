import type { Metadata } from 'next';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { ConfigProvider } from 'antd';
import itIT from 'antd/locale/it_IT';
import './globals.css';

// La cornice comune a tutte le pagine: intestazione, titolo, impostazioni
// generali. Quello che cambia da una pagina all'altra arriva in children.

export const metadata: Metadata = {
    title: 'Mini ERP',
    description: 'Gestionale dipendenti',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="it">
            <body>
                {/* Senza questo, per un istante vedresti la pagina senza
                    grafica: gli stili arriverebbero dopo il testo. */}
                <AntdRegistry>
                    {/* Mette in italiano le scritte di Ant Design. */}
                    <ConfigProvider locale={itIT}>
                        <div style={{ padding: '2rem' }}>
                            <h1>Mini ERP</h1>
                            {children}
                        </div>
                    </ConfigProvider>
                </AntdRegistry>
            </body>
        </html>
    );
}
