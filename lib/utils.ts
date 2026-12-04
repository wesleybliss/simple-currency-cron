export const isElapsedTimeGteHours = (startDate: Date, endDate: Date, maxHours: number): boolean => {
    
    if (startDate.getTime() >= endDate.getTime())
        throw new Error(`Start date must be less than end date (${startDate.getTime()}, ${endDate.getTime()})`)
    
    const timeDifference = Math.abs(endDate.getTime() - startDate.getTime())
    const elapsedHours = timeDifference / (1000 * 3600)
    
    return elapsedHours >= maxHours
}

export const ensureValidCurrencyRate = (rate: unknown): number => {
    
    let value: number
    
    if (typeof rate === 'number')
        value = rate
    else if (typeof rate === 'string')
        value = parseFloat(rate)
    else
        value = 0
    
    if (Number.isNaN(value))
        value = 0
    
    if (value === 0)
        value = 0.0
    
    return value
}

export type CurrencyItem = {
    symbol: string
    name: string
    rate: number
}

export const ensureValidCurrency = (currency: CurrencyItem): CurrencyItem => {
    
    currency.rate = ensureValidCurrencyRate(currency.rate)
    
    return currency
}

export const toErrorMessage = (error: unknown): string => {
    
    if (error instanceof Error)
        return error.message
    
    return 'Unknown error'
}
