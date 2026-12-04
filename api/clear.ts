import type { VercelRequest, VercelResponse } from '@vercel/node'

import * as kv from '../lib/kv.ts'
import { toErrorMessage } from '../lib/utils.ts'

const allowedKeys = ['currencies', 'pairs']

export default async (req: VercelRequest, res: VercelResponse): Promise<void> => {
    
    try {
        
        const key = Array.isArray(req.query.key) ? req.query.key[0] : req.query.key
        
        if (!key || !allowedKeys.includes(key)) {
            console.warn(`clear: not allowed key: "${key}" in ${allowedKeys}`)
            res.status(401).json({})
            return
        }
        
        await kv.deleteByKey(key)
        
        res.status(200).json({ cleared: key })
    } catch (error) {
        res.status(500).json({
            error: toErrorMessage(error),
        })
    }
}
