import { hashPassword, comparePassword } from '../../../src/modules/auth/service';

describe('Password hashing', () => {
  it('should hash a password and verify it correctly', async () => {
    const password = 'mySecurePassword123';
    const hashed = await hashPassword(password);

    expect(hashed).not.toBe(password);
    expect(hashed).toHaveLength(60);

    const isMatch = await comparePassword(password, hashed);
    expect(isMatch).toBe(true);
  });

  it('should reject wrong password', async () => {
    const hashed = await hashPassword('correctPassword');

    const isMatch = await comparePassword('wrongPassword', hashed);
    expect(isMatch).toBe(false);
  });

  it('should generate unique hashes for same password', async () => {
    const password = 'samePassword123';
    const hash1 = await hashPassword(password);
    const hash2 = await hashPassword(password);

    expect(hash1).not.toBe(hash2);

    expect(await comparePassword(password, hash1)).toBe(true);
    expect(await comparePassword(password, hash2)).toBe(true);
  });
});
