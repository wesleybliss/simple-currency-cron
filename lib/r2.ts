import { AwsClient } from 'aws4fetch'

import { getR2Config, type R2Config } from './env.ts'

const DEFAULT_CACHE_CONTROL = 'public, max-age=1800, s-maxage=3600'

const createClient = (config: R2Config): AwsClient => new AwsClient({
    accessKeyId: config.accessKeyId,
    secretAccessKey: config.secretAccessKey,
    service: 's3',
    region: 'auto',
})

export const uploadJson = async (
    key: string,
    payload: unknown,
    {
        cacheControl = DEFAULT_CACHE_CONTROL,
    }: {
        cacheControl?: string
    } = {},
): Promise<{ bucket: string, key: string, bytes: number }> => {
    
    const config = getR2Config()
    const client = createClient(config)
    const normalizedKey = key.replace(/^\/+/, '')
    const url = `https://${config.accountId}.r2.cloudflarestorage.com/${config.bucket}/${normalizedKey}`
    const body = JSON.stringify(payload)
    
    const response = await client.fetch(url, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': cacheControl,
        },
        body,
    })
    
    if (!response.ok) {
        const text = await response.text().catch(() => '')
        throw new Error(`R2 PUT ${normalizedKey} failed (${response.status}): ${text}`)
    }
    
    return {
        bucket: config.bucket,
        key: normalizedKey,
        bytes: Buffer.byteLength(body, 'utf8'),
    }
}

type CurrenciesPayload = {
    source: string
    timestamp: number
    data: {
        currencies: Array<{
            symbol: string
            name: string
            rate: number
        }>
    }
}

export const uploadCurrencies = (payload: CurrenciesPayload): Promise<{ bucket: string, key: string, bytes: number }> => {
    
    const { prefix } = getR2Config()
    const key = prefix ? `${prefix}/currencies.json` : 'currencies.json'
    
    return uploadJson(key, payload)
}
