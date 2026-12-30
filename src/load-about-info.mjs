export async function loadAboutInfo(getAboutInfoFn) {
    try {
        return await getAboutInfoFn();
    } catch (error) {
        console.error('Falha ao buscar informações do app:', error);
        return null;
    }
}
