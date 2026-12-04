import type { VercelRequest, VercelResponse } from '@vercel/node'

import * as cache from '../lib/cache.ts'
import pkg from '../package.json' with { type: 'json' }

export default async (req: VercelRequest, res: VercelResponse): Promise<void> => {
    
    if (req.method === 'OPTIONS') {
        res.status(200).end()
        return
    }
    
    const currencies = await cache.readCurrencies()
    const pairs = await cache.readPairs()
    const converts = await cache.readConverts()
    const convertLength = Array.isArray(converts) ? converts.length : 0
    
    console.log('/status', {
        currencies,
        pairs,
        converts,
    })
    
    res.status(200).json({
        name: pkg.name,
        version: pkg.version,
        currencies: currencies?.data?.currencies?.length || 0,
        pairs: Object.keys(pairs || {}).length,
        converts: convertLength,
    })
}
