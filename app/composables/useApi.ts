import axios from "axios";

export const useApi = () => {

    const api = axios.create({
        baseURL: 'https://api.jikan.moe/v4',
        timeout: 3000,
    });

    return {
        api
    }
}