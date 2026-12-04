import './global.css'

import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
    title: 'Simple Currency',
    description: 'Currency exchange rates and converter',
}

export default function RootLayout({
    children,
}: {
    children: ReactNode
}) {
    return (
        <html lang="en" data-arp="">
            <body>
                {children}
            </body>
        </html>
    )
}
