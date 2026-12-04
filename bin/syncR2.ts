import { fetchRemoteCurrencies } from '../lib/currencies.ts'
import { uploadCurrencies } from '../lib/r2.ts'

const main = async (): Promise<void> => {
    
    console.info('sync: fetching remote currencies from OpenExchangeRates...')
    const payload = await fetchRemoteCurrencies({ source: 'r2' })
    
    console.info(`sync: uploading ${payload.data.currencies.length} currencies to R2...`)
    const upload = await uploadCurrencies(payload)
    
    console.info(`sync: done -> ${upload.bucket}/${upload.key} (${upload.bytes} bytes)`)
}

main().catch(error => {
    console.error('sync: failed', error)
    process.exit(1)
})
