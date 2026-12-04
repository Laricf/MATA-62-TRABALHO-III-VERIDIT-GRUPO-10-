import { PlaceholderPasswordHasher } from './password-hasher.service.js';

describe('PlaceholderPasswordHasher', () => {
  const hasher = new PlaceholderPasswordHasher();

  it('should hash a password asynchronously', async () => {
    await expect(hasher.hash('000000')).resolves.toBe('000000');
  });

  it('should match a password against its hash', async () => {
    const hash = await hasher.hash('000000');

    await expect(hasher.compare('000000', hash)).resolves.toBe(true);
  });

  it('should reject a wrong password', async () => {
    const hash = await hasher.hash('000000');

    await expect(hasher.compare('000001', hash)).resolves.toBe(false);
  });
});
