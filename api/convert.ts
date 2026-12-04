import type { VercelRequest, VercelResponse } from '@vercel/node'

import * as cache from '../lib/cache.ts'
import openExchangeRatesApi from '../lib/openExchangeRatesApi.ts'
import { toErrorMessage } from '../lib/utils.ts'

export default async (req: VercelRequest, res: VercelResponse): Promise<void> => {
    
    try {
        
        const from = Array.isArray(req.query.from) ? req.query.from[0] : req.query.from
        const to = Array.isArray(req.query.to) ? req.query.to[0] : req.query.to
        const valueRaw = Array.isArray(req.query.value) ? req.query.value[0] : req.query.value
        const refreshRaw = Array.isArray(req.query.refresh) ? req.query.refresh[0] : req.query.refresh
        
        if (!from || !to || !valueRaw)
            throw new Error('from, to and value are required')
        
        const baseName = from.toUpperCase()
        const targetName = to.toUpperCase()
        const value = Number(valueRaw)
        
        if (Number.isNaN(value))
            throw new Error('value must be a number')
        
        const refresh = refreshRaw === 'true' || refreshRaw === '1'
        const pair = [baseName, targetName].sort().join('-')
        
        if (refresh)
            await cache.deleteConverts(pair)
        
        const cached = (await cache.readConverts(pair))?.data
        
        let base: number
        let target: number
        let source = 'remote'
        
        if (cached) {
            console.info('convert: read from cache')
            base = cached.rates[baseName]
            target = cached.rates[targetName]
            source = 'cache'
        } else {
            const data = await openExchangeRatesApi
                .get<{ rates: Record<string, number> }>(`latest.json?symbols=${baseName},${targetName}&prettyprint=false`)
            
            console.info('convert: read from remote, caching')
            
            await cache.writeConverts({
                timestamp: Date.now(),
                data: {
                    rates: data.rates,
                },
            }, pair)
            
            base = data.rates[baseName]
            target = data.rates[targetName]
        }
        
        const exchangeRate = base / target
        
        res.status(200).json({
            [baseName]: base,
            [targetName]: target,
            result: value * exchangeRate,
            source,
        })
    } catch (error) {
        try {
            const from = Array.isArray(req.query.from) ? req.query.from[0] : req.query.from
            const to = Array.isArray(req.query.to) ? req.query.to[0] : req.query.to
            
            if (from && to) {
                const pair = [from.toUpperCase(), to.toUpperCase()].sort().join('-')
                const cached = await cache.readConverts(pair)
                console.log('/convert cached rates', cached)
            }
        } catch (innerError) {
            console.error('/convert failed to read cached rates', innerError)
        }
        
        console.error('/convert failed', error)
        res.status(500).json({
            error: toErrorMessage(error),
        })
    }
}
