import { randomUUID } from 'node:crypto';

export function createFavoritePartitionName() {
    return `favorito-${randomUUID()}`;
}

export async function applyFavoriteCookies({ cookiesApi, favorite }) {
    const cookies = favorite.cookie ?? [];
    await Promise.all(
        cookies.map((entry) =>
            cookiesApi.set({
                url: favorite.url,
                name: entry.nome,
                value: entry.valor,
                path: '/',
                secure: true,
            }),
        ),
    );
}
