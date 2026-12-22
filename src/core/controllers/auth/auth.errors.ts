export const authErrors = {
    unauthorized: 'Sua sessão expirou. Entre novamente em outra aba.',
    invalidCredentials: 'Usuário ou senha inválidos',
    tooManyAttempts: 'Muitas tentativas. Tente novamente em 15 minutos.',
    notConfigured:
        'O acesso ao admin não está configurado. Veja as variáveis ADMIN_USER, ADMIN_PASSWORD_HASH e AUTH_SECRET no README.',
} as const
