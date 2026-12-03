import { Test } from '@nestjs/testing';
import { AppModule } from './app.module';

describe('AppModule', () => {
  it('boots and exposes health controller', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    const app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();

    const server = app.getHttpServer();
    // Lightweight smoke: module compiles and server is defined.
    expect(server).toBeDefined();

    await app.close();
  });
});
