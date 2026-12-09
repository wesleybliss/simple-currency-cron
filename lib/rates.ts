export const DEFAULT_RATES_URL = 'https://grana.gammagamma.co/rates/currencies.json'

export type CurrencyRate = {
    symbol: string
    name: string
    rate: number
}

export type RatesPayload = {
    source: string
    timestamp: number
    data: {
        currencies: CurrencyRate[]
    }
}

export type ConvertResult = {
    from: string
    to: string
    amount: number
    rate: number
    result: number
    source: string
    timestamp: number
}

export const getRatesUrl = (): string => {
    
    if (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_RATES_URL)
        return process.env.NEXT_PUBLIC_RATES_URL
    
    return DEFAULT_RATES_URL
}

export const fetchRates = async (url = getRatesUrl()): Promise<RatesPayload> => {
    
    const response = await fetch(url)
    
    if (!response.ok)
        throw new Error(`Failed to fetch rates (${response.status})`)
    
    const payload = await response.json() as RatesPayload
    
    if (!payload?.data?.currencies || !Array.isArray(payload.data.currencies))
        throw new Error('Rates payload is missing currencies')
    
    return payload
}

export const findRate = (currencies: CurrencyRate[], symbol: string): CurrencyRate | undefined =>
    currencies.find(it => it.symbol === symbol.toUpperCase())

export const convertAmount = (
    currencies: CurrencyRate[],
    {
        from,
        to,
        amount,
        source,
        timestamp,
    }: {
        from: string
        to: string
        amount: number
        source: string
        timestamp: number
    },
): ConvertResult => {
    
    const fromCurrency = findRate(currencies, from)
    const toCurrency = findRate(currencies, to)
    
    if (!fromCurrency)
        throw new Error(`Unknown currency: ${from}`)
    
    if (!toCurrency)
        throw new Error(`Unknown currency: ${to}`)
    
    if (!(fromCurrency.rate > 0) || !(toCurrency.rate > 0))
        throw new Error('Currency rates must be positive')
    
    // OER-style rates are quoted vs USD; cross-convert with to/from.
    const rate = toCurrency.rate / fromCurrency.rate
    
    return {
        from: fromCurrency.symbol,
        to: toCurrency.symbol,
        amount,
        rate,
        result: amount * rate,
        source,
        timestamp,
    }
}
