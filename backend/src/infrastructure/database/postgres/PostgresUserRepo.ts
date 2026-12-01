import { Injectable } from '@nestjs/common';
import { UserRepositoryPort } from '../../../application/ports/out/UserRepositoryPort';
import { User, UserRole } from '../../../domain/entities/User';
import { DatabaseService } from './DatabaseService';
import { normalizeEthiopianPhone } from '../../../domain/utils/phone';

@Injectable()
export class PostgresUserRepo implements UserRepositoryPort {
  constructor(private readonly db: DatabaseService) {}

  public async findById(id: string): Promise<User | null> {
    if (!id) return null;
    const res = await this.db.query('SELECT * FROM users WHERE id = $1', [id]);
    return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
  }

  public async findByUsername(username: string): Promise<User | null> {
    if (!username) return null;
    const clean = username.trim().toLowerCase();
    const normalized = normalizeEthiopianPhone(clean);
    const intlPlus = normalized.startsWith('0') ? '+251' + normalized.slice(1) : normalized;
    const intlNoPlus = normalized.startsWith('0') ? '251' + normalized.slice(1) : normalized;

    const res = await this.db.query(
      `SELECT * FROM users 
       WHERE LOWER(username) = LOWER($1) 
          OR phone_number = $1 
          OR ($2 <> '' AND (LOWER(username) = LOWER($2) OR phone_number IN ($2, $3, $4)))`,
      [clean, normalized, intlPlus, intlNoPlus]
    );
    return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
  }

  public async findAllTeachers(): Promise<User[]> {
    const res = await this.db.query("SELECT * FROM users WHERE role = 'TEACHER' ORDER BY full_name ASC");
    return res.rows.map(r => this.mapRow(r));
  }

  public async save(user: User): Promise<User> {
    const query = `
      INSERT INTO users (id, username, phone_number, password_hash, role, full_name, full_name_amharic, student_id, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (id) DO UPDATE SET
        username = EXCLUDED.username,
        phone_number = EXCLUDED.phone_number,
        password_hash = EXCLUDED.password_hash,
        role = EXCLUDED.role,
        full_name = EXCLUDED.full_name,
        full_name_amharic = EXCLUDED.full_name_amharic,
        student_id = EXCLUDED.student_id;
    `;
    await this.db.query(query, [
      user.id,
      user.username,
      user.phoneNumber || null,
      user.passwordHash,
      user.role,
      user.fullName,
      user.fullNameAmharic,
      user.studentId || null,
      user.createdAt
    ]);

    return user;
  }

  private mapRow(row: any): User {
    return new User(
      row.id,
      row.username,
      '',
      row.password_hash || row.passwordHash || '',
      row.role as UserRole,
      row.full_name || row.fullName || '',
      row.full_name_amharic || row.fullNameAmharic || '',
      row.student_id || row.studentId || null,
      new Date(row.created_at || row.createdAt || Date.now()),
      row.phone_number || row.phoneNumber || ''
    );
  }
}
