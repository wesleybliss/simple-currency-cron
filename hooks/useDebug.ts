import { useEffect, useMemo } from 'react'

import Api from '../lib/api.ts'

type StatusResponse = {
    name: string
    version: string
    currencies: number
    pairs: number
    converts: number
}

type DebugApi = {
    fetchStatus: () => Promise<StatusResponse>
    clearAll: () => Promise<unknown[]>
}

declare global {
    interface Window {
        simpleCurrency?: DebugApi
    }
}

const useDebug = (): void => {
    
    const api = useMemo(() => {
        if (typeof window === 'undefined')
            return null
        
        const baseUrl = `${window.location.protocol}//${window.location.host}/api`
        return new Api(baseUrl)
    }, [])
    
    useEffect(() => {
        
        if (!api || window.simpleCurrency)
            return
        
        window.simpleCurrency = {
            fetchStatus: async () => {
                const response = await api.get<StatusResponse>('status')
                return response
            },
            clearAll: async () => {
                const response = await Promise.all([
                    api.get<unknown>('clear?key=pairs'),
                    api.get<unknown>('clear?key=currencies'),
                ])
                return response
            },
        }
    }, [api])
}

export default useDebug
