

export const useAuth = () => {
    const token = useCookie('auth_token');
    const user = useState<any | null>('auth_user', () => null);

    const login = async (id: string, password: string) => {
        try {
            const { token: newToken, user: userData } = await $fetch<{ token: string, user: any }>('/api/auth/login', {
                method: 'POST',
                body: { id, password }
            });

            token.value = newToken;
            user.value = userData;
            return true;
        } catch (e) {
            console.error(e);
            return false;
        }
    };

    const logout = () => {
        token.value = null;
        user.value = null;
        navigateTo('/login');
    };

    return {
        token,
        user,
        login,
        logout
    };
};
