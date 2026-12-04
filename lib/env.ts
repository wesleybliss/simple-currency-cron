export type R2Config = {
    accountId: string
    accessKeyId: string
    secretAccessKey: string
    bucket: string
    prefix: string
}

const len = (key: string, value: unknown): string => {
    if (typeof value === 'string' && value.length > 0)
        return value
    
    throw new Error(`env: empty string (${key}: '${String(value)}'))`)
}

const und = <T>(key: string, value: T | undefined, defaultValue?: T): T => {
    if (value === undefined) {
        if (defaultValue !== undefined)
            return defaultValue
        
        throw new Error(`env: undefined (${key})`)
    }
    
    return value
}

export const str = (key: string, defaultValue?: string): string =>
    len(key, und(key, process.env[key], defaultValue))

export const int = (key: string, defaultValue?: number): number => {
    const value = und<string | number>(key, process.env[key], defaultValue)
    return parseInt(String(value), 10)
}

export const bol = (key: string, defaultValue?: boolean): boolean => {
    
    const value = und<string | boolean>(key, process.env[key], defaultValue)
    
    if (value === true || value === false)
        return value
    
    if (value === 'true')
        return true
    
    if (value === 'false')
        return false
    
    throw new Error(`env: not bool (${key})`)
}

export const optStr = (key: string, defaultValue: string | null = null): string | null => {
    
    const value = process.env[key]?.trim()
    
    if (!value)
        return defaultValue
    
    return value
}

export const getR2Config = (): R2Config => ({
    accountId: str('R2_ACCOUNT_ID'),
    accessKeyId: str('R2_ACCESS_KEY_ID'),
    secretAccessKey: str('R2_SECRET_ACCESS_KEY'),
    bucket: str('R2_BUCKET_NAME', 'grana'),
    prefix: str('R2_RATES_PREFIX', 'rates').replace(/^\/+|\/+$/g, ''),
})

export const getCronSecret = (): string | null => optStr('CRON_SECRET')

const env = {
    openExchangeRates: {
        appId: str('OPEN_EXCHANGE_RATES_APP_ID'),
    },
}

export default env
