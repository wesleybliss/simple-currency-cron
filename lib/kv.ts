import { kv } from '@vercel/kv'

type KvClient = {
    get: <T>(key: string) => Promise<T | null>
    set: <T>(key: string, value: T) => Promise<unknown>
    del: (key: string) => Promise<number>
}

const client = kv as unknown as KvClient

export const readFactory = <T>(key: string) => async (): Promise<T | null> => {
    
    try {
        return await client.get<T>(key)
    } catch (error) {
        console.error(error)
        throw new Error(`Failed to read ${key} from cache`)
    }
}

export const writeFactory = <T>(key: string) => async (data: T): Promise<unknown> => {
    
    try {
        return await client.set(key, data)
    } catch (error) {
        console.error(error)
        throw new Error(`Failed to write ${key} to cache`)
    }
}

export const deleteFactory = (key: string) => async (): Promise<number> => {
    
    try {
        return await client.del(key)
    } catch (error) {
        console.error(error)
        throw new Error(`Failed to delete ${key} to cache`)
    }
}

export const readByKey = <T>(key: string): Promise<T | null> => readFactory<T>(key)()
export const writeByKey = <T>(key: string, data: T): Promise<unknown> => writeFactory<T>(key)(data)
export const deleteByKey = (key: string): Promise<number> => deleteFactory(key)()
