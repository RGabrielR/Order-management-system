import { JwtStrategy } from './jwt.strategy';
import { ConfigService } from '@nestjs/config';

describe('JwtStrategy', () => {
  it('maps payload to AuthUser', () => {
    const configServiceMock = {
      get: (key: string) => {
        if (key === 'JWT') {
          return { SECRET: 'test-secret' };
        }
        return undefined;
      },
    } as ConfigService;

    const strategy = new JwtStrategy(configServiceMock);
    const user = strategy.validate({ sub: 'user-1', username: 'admin' });
    expect(user).toEqual({ id: 'user-1', username: 'admin' });
  });
});
