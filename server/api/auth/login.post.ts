import { createError } from 'h3';
import jwt from 'jsonwebtoken';
import { createHash } from 'crypto';
import { useSvcdb1 } from '../../utils/svcdb1';

const JWT_SECRET = process.env.JWT_SECRET || 'whatbot-secret-key-12345';

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { id, password } = body;

    if (!id || !password) {
        throw createError({
            statusCode: 400,
            message: 'ID and Password are required'
        });
    }

    // Hash password with SHA-256 (DB 패스워드 포맷에 맞춤)
    const hashedPassword = createHash('sha256').update(password).digest('hex');

    const db = useSvcdb1();

    let rows: any[];
    try {
        const [result] = await db.execute(
            'SELECT staffno, Sid, Name, DeptNo, RoleCDs FROM staffmst WHERE Sid = ? AND Pw = ?',
            [id, hashedPassword]
        );
        rows = result as any[];
    } catch (error: any) {
        console.error('Login DB error:', error);
        throw createError({
            statusCode: 500,
            message: 'Database error: ' + error.message
        });
    }

    if (!rows || rows.length === 0) {
        throw createError({
            statusCode: 401,
            message: 'Invalid credentials'
        });
    }

    const user = rows[0] as any;

    const token = jwt.sign(
        {
            id: user.Sid,
            staffno: user.staffno || user.StaffNo,
            name: user.Name,
            deptNo: user.DeptNo,
            role: user.RoleCDs
        },
        JWT_SECRET,
        { expiresIn: '8h' }
    );

    return {
        token,
        user: {
            id: user.Sid,
            staffno: user.staffno || user.StaffNo,
            name: user.Name,
            deptNo: user.DeptNo
        }
    };
});
