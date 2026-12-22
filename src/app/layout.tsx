import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { APP_TITLE } from './constants';

export const metadata: Metadata = {
    title: APP_TITLE,
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
