import type { VercelRequest, VercelResponse } from '@vercel/node'

import * as cache from '../lib/cache.ts'
import { fetchRemoteCurrencies } from '../lib/currencies.ts'
import { toErrorMessage } from '../lib/utils.ts'

const cacheEnabled = true

export default async (_req: VercelRequest, res: VercelResponse): Promise<void> => {
    
    try {
        
        console.log('currencies: warming cache')
        res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=3600')
        
        let source = 'remote'
        const cached = await cache.readCurrencies()
        
        if (cacheEnabled && cached) {
            source = 'cache'
            console.info(`currencies: read from cache (${cached.data.currencies.length})`)
            res.status(200).json({
                source,
                ...cached,
            })
            return
        }
        
        console.log('currencies: fetching remote currencies')
        const { timestamp, data } = await fetchRemoteCurrencies({ source })
        
        console.info('currencies: read from remote, caching')
        await cache.writeCurrencies({
            timestamp,
            data,
        })
        
        res.status(200).json({
            source,
            timestamp,
            data,
        })
    } catch (error) {
        console.error('currencies: error', error)
        res.status(500).json({
            error: toErrorMessage(error),
        })
    }
}
