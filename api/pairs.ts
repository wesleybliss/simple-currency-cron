import type { VercelRequest, VercelResponse } from '@vercel/node'

import * as cache from '../lib/cache.ts'
import openExchangeRatesApi from '../lib/openExchangeRatesApi.ts'
import { toErrorMessage } from '../lib/utils.ts'

type PairsBody = {
    base?: string
    targets?: string[]
    value?: number | string
    refresh?: boolean
}

export default async (req: VercelRequest, res: VercelResponse): Promise<void> => {
    
    try {
        const body = (req.body ?? {}) as PairsBody
        
        if (!body.base)
            throw new Error('base is required')
        if (!body.targets)
            throw new Error('targets is required')
        if (!body.value)
            throw new Error('value is required')
        
        const baseName = body.base.toUpperCase()
        const targetNames = body.targets.map(it => it.toUpperCase())
        const refresh = body.refresh ?? false
        const pair = `${baseName}-${targetNames.sort().join('-')}`
        
        if (refresh)
            await cache.deletePairs(pair)
        
        const cached = await cache.readPairs(pair)
        let source = 'remote'
        
        if (cached) {
            source = 'cache'
            console.info('pairs: read from cache')
            res.status(200).json({
                source,
                ...cached,
            })
            return
        }
        
        const timestamp = Date.now()
        const data = await openExchangeRatesApi
            .get<{ rates: Record<string, number> }>(`latest.json?symbols=${baseName},${targetNames.join(',')}&prettyprint=false`)
        
        console.info('pairs: read from remote, caching')
        
        await cache.writePairs({
            timestamp,
            data: {
                rates: data.rates,
            },
        }, pair)
        
        res.status(200).json({
            timestamp,
            data: {
                rates: data.rates,
            },
            source,
        })
    } catch (error) {
        res.status(500).json({
            error: toErrorMessage(error),
        })
    }
}
