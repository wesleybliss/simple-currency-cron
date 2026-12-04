import Api from './api.ts'
import env from './env.ts'

export const baseUrl = 'https://openexchangerates.org/api'

export default new Api(baseUrl, {
    headers: {
        ...Api.defaultHeaders,
        Authorization: `Token ${env.openExchangeRates.appId}`,
    },
})
