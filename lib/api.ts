type HeadersInput = HeadersInit

export default class Api {
    
    static defaultHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
    }
    
    private readonly baseUrl: string
    private readonly headers: HeadersInput
    
    constructor(baseUrl: string, {
        headers = Api.defaultHeaders,
    }: { headers?: HeadersInput } = {}) {
        
        if (!baseUrl || typeof baseUrl !== 'string')
            throw new Error('The baseUrl must be a string')
        
        this.baseUrl = baseUrl
        this.headers = headers
    }
    
    private makeUrl(endpoint: string): string {
        
        if (endpoint.startsWith('/'))
            endpoint = endpoint.substring(1)
        
        return `${this.baseUrl}/${endpoint}`
    }
    
    private makeHeaders(extraHeaders: HeadersInput = {}): HeadersInput {
        return {
            ...this.headers,
            ...extraHeaders,
        }
    }
    
    async get<TResponse>(endpoint: string): Promise<TResponse> {
        
        const url = this.makeUrl(endpoint)
        const response = await fetch(url, {
            headers: this.makeHeaders(),
        })
        
        if (!response.ok)
            throw new Error(`HTTP error status: ${response.status}`)
        
        return await response.json() as TResponse
    }
    
    async post<TBody, TResponse>(endpoint: string, body: TBody): Promise<TResponse> {
        
        const url = this.makeUrl(endpoint)
        const response = await fetch(url, {
            method: 'POST',
            headers: this.makeHeaders(),
            body: JSON.stringify(body),
        })
        
        if (!response.ok)
            throw new Error(`HTTP error status: ${response.status}`)
        
        return await response.json() as TResponse
    }
    
    async put<TBody, TResponse>(endpoint: string, body: TBody): Promise<TResponse> {
        
        const url = this.makeUrl(endpoint)
        const response = await fetch(url, {
            method: 'PUT',
            headers: this.makeHeaders(),
            body: JSON.stringify(body),
        })
        
        if (!response.ok)
            throw new Error(`HTTP error status: ${response.status}`)
        
        return await response.json() as TResponse
    }
    
    async delete(endpoint: string): Promise<void> {
        
        const url = this.makeUrl(endpoint)
        const response = await fetch(url, {
            method: 'DELETE',
            headers: this.makeHeaders(),
        })
        
        if (!response.ok)
            throw new Error(`HTTP error status: ${response.status}`)
    }
}
