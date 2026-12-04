import * as kv from './kv.ts'
import { isElapsedTimeGteHours } from './utils.ts'

export type CacheEntry<TData> = {
    timestamp: number
    data: TData
}

export const needsUpdate = (timestamp: number, maxHours: number): boolean => isElapsedTimeGteHours(
    new Date(timestamp),
    new Date(),
    maxHours,
)

export const readFactory = <TData>(key: string, maxHours = 6) => async (subKey: string | null = null): Promise<CacheEntry<TData> | null> => {
    
    const fullKey = subKey ? `${key}:${subKey}` : key
    const cached = await kv.readByKey<CacheEntry<TData>>(fullKey)
    
    if (!cached)
        return null
    
    const { timestamp, data } = cached
    
    if (!timestamp || !data)
        return null
    
    if (needsUpdate(timestamp, maxHours))
        return null
    
    return cached
}

export const writeFactory = <TData>(key: string) => (data: CacheEntry<TData>, subKey: string | null = null): Promise<unknown> => {
    
    const fullKey = subKey ? `${key}:${subKey}` : key
    
    return kv.writeByKey(fullKey, data)
}

export const deleteFactory = (key: string) => (subKey: string | null = null): Promise<number> => {
    
    const fullKey = subKey ? `${key}:${subKey}` : key
    
    return kv.deleteByKey(fullKey)
}

export type CurrenciesData = {
    currencies: Array<{
        symbol: string
        name: string
        rate: number
    }>
}

export type RatesData = {
    rates: Record<string, number>
}

export const readCurrencies = readFactory<CurrenciesData>('currencies', 6)
export const writeCurrencies = writeFactory<CurrenciesData>('currencies')
export const deleteCurrencies = deleteFactory('currencies')

export const readPairs = readFactory<RatesData>('pairs', 6)
export const writePairs = writeFactory<RatesData>('pairs')
export const deletePairs = deleteFactory('pairs')

export const readConverts = readFactory<RatesData>('converts', 6)
export const writeConverts = writeFactory<RatesData>('converts')
export const deleteConverts = deleteFactory('converts')
