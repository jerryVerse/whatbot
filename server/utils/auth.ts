import jwt from 'jsonwebtoken';
import type { H3Event } from 'h3';

const JWT_SECRET = process.env.JWT_SECRET || 'whatbot-secret-key-12345';

interface JwtPayload {
    id: string;       // Sid
    staffno: number;  // staffno
    name: string;
    deptNo: number;
    role: string;
}

/**
 * JWT 토큰에서 사용자 정보를 추출합니다.
 * 쿠키(auth_token) 또는 Authorization 헤더에서 토큰을 읽습니다.
 */
export const getUserFromEvent = (event: H3Event): JwtPayload | null => {
    // 1. 쿠키에서 토큰 확인
    let token = getCookie(event, 'auth_token');

    // 2. Authorization 헤더에서 토큰 확인
    if (!token) {
        const authHeader = getHeader(event, 'authorization');
        if (authHeader?.startsWith('Bearer ')) {
            token = authHeader.substring(7);
        }
    }

    if (!token) return null;

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
        return decoded;
    } catch (e) {
        console.error('JWT verification failed:', e);
        return null;
    }
};

/**
 * 인증이 필수인 경우 사용. 토큰이 없으면 401 에러를 던집니다.
 */
export const requireAuth = (event: H3Event): JwtPayload => {
    const user = getUserFromEvent(event);
    if (!user) {
        throw createError({
            statusCode: 401,
            message: '인증이 필요합니다. 다시 로그인해주세요.'
        });
    }
    return user;
};
