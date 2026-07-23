import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    // Ant Design va ricompilato insieme al progetto, altrimenti alcune
    // sue parti non funzionano con il rendering sul server.
    transpilePackages: ['antd', '@ant-design/icons', 'rc-util', 'rc-picker'],

    // Toglie il pulsante nero che Next.js mette in basso a sinistra
    // durante lo sviluppo. Serve solo a chi vuole controllare come sono
    // state caricate le pagine: qui da' fastidio e basta.
    devIndicators: false,
};

export default nextConfig;
