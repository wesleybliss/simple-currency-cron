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

export const toErrorMessage = (error: unknown): string => {
    
    if (error instanceof Error)
        return error.message
    
    return 'Unknown error'
}
