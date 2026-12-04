import type { VercelRequest, VercelResponse } from '@vercel/node'

import { fetchRemoteCurrencies } from '../lib/currencies.ts'
import { getCronSecret } from '../lib/env.ts'
import { uploadCurrencies } from '../lib/r2.ts'
import { toErrorMessage } from '../lib/utils.ts'

export default async (req: VercelRequest, res: VercelResponse): Promise<void> => {
    
    res.setHeader('Cache-Control', 'no-store')
    
    if (req.method !== 'GET' && req.method !== 'POST') {
        res.status(405).json({ error: 'Method not allowed' })
        return
    }
    
    const cronSecret = getCronSecret()
    
    if (cronSecret && req.headers.authorization !== `Bearer ${cronSecret}`) {
        console.warn('sync: unauthorized request')
        res.status(401).json({ error: 'Unauthorized' })
        return
    }
    
    try {
        console.info('sync: fetching remote currencies')
        const payload = await fetchRemoteCurrencies({ source: 'r2' })
        
        console.info(`sync: uploading ${payload.data.currencies.length} currencies to R2`)
        const upload = await uploadCurrencies(payload)
        
        console.info(`sync: uploaded ${upload.key} (${upload.bytes} bytes)`)
        
        res.status(200).json({
            ok: true,
            ...upload,
            count: payload.data.currencies.length,
            timestamp: payload.timestamp,
        })
    } catch (error) {
        console.error('sync: error', error)
        res.status(500).json({
            error: toErrorMessage(error),
        })
    }
}
