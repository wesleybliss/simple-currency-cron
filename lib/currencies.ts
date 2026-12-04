import openExchangeRatesApi from './openExchangeRatesApi.ts'
import { ensureValidCurrencyRate } from './utils.ts'

const MIN_CURRENCY_COUNT = 100
const MIN_VALID_RATE_RATIO = 0.9

type OerLatestResponse = {
    rates?: Record<string, unknown>
}

type FetchCurrenciesResult = {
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

export const fetchRemoteCurrencies = async ({ source = 'r2' }: { source?: string } = {}): Promise<FetchCurrenciesResult> => {
    
    const timestamp = Date.now()
    const [currencies, latest] = await Promise.all([
        openExchangeRatesApi.get<Record<string, string>>('currencies.json'),
        openExchangeRatesApi.get<OerLatestResponse>('latest.json?prettyprint=false'),
    ])
    
    if (!currencies || typeof currencies !== 'object')
        throw new Error('OpenExchangeRates returned invalid currencies payload')
    
    if (!latest?.rates || typeof latest.rates !== 'object')
        throw new Error('OpenExchangeRates returned invalid rates payload')
    
    const list = Object.keys(currencies).map(it => ({
        symbol: it,
        name: currencies[it],
        rate: ensureValidCurrencyRate(latest.rates?.[it]),
    }))
    
    if (list.length < MIN_CURRENCY_COUNT)
        throw new Error(`Refusing to publish: expected >= ${MIN_CURRENCY_COUNT} currencies, got ${list.length}`)
    
    const usd = list.find(it => it.symbol === 'USD')
    
    if (!usd || usd.rate !== 1)
        throw new Error(`Refusing to publish: invalid USD rate (${usd?.rate})`)
    
    const validRateCount = list.filter(it => it.rate > 0).length
    const validRatio = validRateCount / list.length
    
    if (validRatio < MIN_VALID_RATE_RATIO)
        throw new Error(`Refusing to publish: only ${validRateCount}/${list.length} currencies have positive rates`)
    
    return {
        source,
        timestamp,
        data: {
            currencies: list,
        },
    }
}
