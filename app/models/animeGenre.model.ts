export interface GenreResponse {
    data: Genre[]
}

export interface Genre {
    mal_id: any
    name: string
    url: string
    count: number
}
