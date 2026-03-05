import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, VersioningType } from '@nestjs/common';
import { Logger } from 'nestjs-pino';
import { App } from 'supertest/types';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { CustomValidationPipe } from '../src/common/pipes/custom-validation-pipe';
import { Db, MongoClient, ObjectId } from 'mongodb';
import * as bcrypt from 'bcryptjs';

describe('Mini OMS (e2e)', () => {
  let app: INestApplication<App>;
  let mongoClient: MongoClient;
  let db: Db;
  let token: string;
  const username = process.env.AUTH_USERNAME || 'admin';
  const password = process.env.AUTH_PASSWORD || 'admin123';

  beforeAll(async () => {
    const dbNameEnv = process.env.MONGODB_DB_TEST;
    const fallbackDbName = process.env.MONGODB_DB_NAME || 'mini_oms';
    const testDbName = dbNameEnv || `${fallbackDbName}-test`;
    process.env.MONGODB_DB = testDbName;
    process.env.MONGODB_DB_NAME = testDbName;

    const mongoUri =
      process.env.MONGODB_URI || 'mongodb://localhost:27017/mini_oms';
    mongoClient = new MongoClient(mongoUri);
    await mongoClient.connect();
    db = mongoClient.db(testDbName);
    const seedUserId = new ObjectId();
    const hashedPassword = await bcrypt.hash(password, 10);
    await db.collection('users').updateOne(
      { username },
      {
        $set: {
          username,
          password: hashedPassword,
          isActive: true,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          _id: seedUserId,
          createdAt: new Date(),
        },
      },
      { upsert: true },
    );

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useLogger(app.get(Logger));
    app.useGlobalPipes(new CustomValidationPipe());
    app.setGlobalPrefix('api');
    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: '1',
    });

    await app.init();

    const loginResponse = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username, password })
      .expect(200);

    token = loginResponse.body.data.accessToken;
  });

  afterEach(async () => {
    await db.collection('orders').deleteMany({});
    await db.collection('notifications').deleteMany({});
    await db.collection('notification_outbox').deleteMany({});
    await db.collection('inventories').deleteMany({});
    await db.collection('products').deleteMany({});
    await db
      .collection('users')
      .deleteMany({ username: { $ne: username } });
  });

  afterAll(async () => {
    await app.close();
    await mongoClient.close();
  });

  it('GET /api/v1/health returns 200', async () => {
    await request(app.getHttpServer()).get('/api/v1/health').expect(200);
  });

  it('POST /api/v1/auth/login returns token', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username, password })
      .expect(200);

    expect(response.body.data.accessToken).toBeDefined();
  });

  it('GET /api/v1/auth/me requires auth', async () => {
    await request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);
  });

  it('GET /api/v1/auth/me returns 200 with token', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
  });

  const createProduct = async (sku = 'SKU-001') => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/products')
      .set('Authorization', `Bearer ${token}`)
      .send({ sku, name: 'Test product' })
      .expect(201);

    return response.body.data.id as string;
  };

  const upsertInventory = async (
    productId: string,
    stockAvailable = 5,
    stockReserved?: number,
  ) => {
    await request(app.getHttpServer())
      .put(`/api/v1/products/${productId}/inventory`)
      .set('Authorization', `Bearer ${token}`)
      .send({ stockAvailable, stockReserved })
      .expect(200);
  };

  it('POST /api/v1/products returns 201', async () => {
    await createProduct();
  });

  it('GET /api/v1/products returns list', async () => {
    const productId = await createProduct();
    const response = await request(app.getHttpServer())
      .get('/api/v1/products')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    const ids = response.body.data.map((item: { id: string }) => item.id);
    expect(ids).toContain(productId);
  });

  it('GET /api/v1/products/:id returns product detail', async () => {
    const productId = await createProduct('SKU-DETAIL');
    const response = await request(app.getHttpServer())
      .get(`/api/v1/products/${productId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body.data.id).toBe(productId);
  });

  it('PATCH /api/v1/products/:id updates product', async () => {
    const productId = await createProduct('SKU-UPDATE');
    const response = await request(app.getHttpServer())
      .patch(`/api/v1/products/${productId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Updated name' })
      .expect(200);

    expect(response.body.data.name).toBe('Updated name');
  });

  it('DELETE /api/v1/products/:id deletes product', async () => {
    const productId = await createProduct('SKU-DELETE');
    await request(app.getHttpServer())
      .delete(`/api/v1/products/${productId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
  });

  it('PUT /api/v1/products/:id/inventory returns 200', async () => {
    const productId = await createProduct();
    await request(app.getHttpServer())
      .put(`/api/v1/products/${productId}/inventory`)
      .set('Authorization', `Bearer ${token}`)
      .send({ stockAvailable: 5 })
      .expect(200);
  });

  it('GET /api/v1/products/:id/inventory returns inventory detail', async () => {
    const productId = await createProduct('SKU-INV-GET');
    await upsertInventory(productId, 8);

    const response = await request(app.getHttpServer())
      .get(`/api/v1/products/${productId}/inventory`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body.data.stockAvailable).toBe(8);
  });

  it('PATCH /api/v1/products/:id/inventory updates inventory', async () => {
    const productId = await createProduct('SKU-INV-PATCH');
    await upsertInventory(productId, 5, 1);

    const response = await request(app.getHttpServer())
      .patch(`/api/v1/products/${productId}/inventory`)
      .set('Authorization', `Bearer ${token}`)
      .send({ stockReserved: 2 })
      .expect(200);

    expect(response.body.data.stockReserved).toBe(2);
  });

  it('DELETE /api/v1/products/:id/inventory deletes inventory', async () => {
    const productId = await createProduct('SKU-INV-DELETE');
    await upsertInventory(productId, 3);

    await request(app.getHttpServer())
      .delete(`/api/v1/products/${productId}/inventory`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
  });

  it('POST /api/v1/products/:id/inventory/adjust allows negative delta', async () => {
    const productId = await createProduct();
    await request(app.getHttpServer())
      .put(`/api/v1/products/${productId}/inventory`)
      .set('Authorization', `Bearer ${token}`)
      .send({ stockAvailable: 5 })
      .expect(200);

    await request(app.getHttpServer())
      .post(`/api/v1/products/${productId}/inventory/adjust`)
      .set('Authorization', `Bearer ${token}`)
      .send({ delta: -2 })
      .expect(200);
  });

  it('POST /api/v1/products/:id/inventory/adjust rejects negative stock', async () => {
    const productId = await createProduct();
    await request(app.getHttpServer())
      .put(`/api/v1/products/${productId}/inventory`)
      .set('Authorization', `Bearer ${token}`)
      .send({ stockAvailable: 1 })
      .expect(200);

    await request(app.getHttpServer())
      .post(`/api/v1/products/${productId}/inventory/adjust`)
      .set('Authorization', `Bearer ${token}`)
      .send({ delta: -2 })
      .expect(400);
  });

  it('POST /api/v1/products rejects duplicate sku', async () => {
    await createProduct('SKU-DUP');
    await request(app.getHttpServer())
      .post('/api/v1/products')
      .set('Authorization', `Bearer ${token}`)
      .send({ sku: 'SKU-DUP', name: 'Duplicate product' })
      .expect(409);
  });

  it('POST /api/v1/users creates a user', async () => {
    const uniqueUsername = `user-${Date.now()}`;
    const response = await request(app.getHttpServer())
      .post('/api/v1/users')
      .send({ username: uniqueUsername, password: 'secret123' })
      .expect(201);

    expect(response.body.data.username).toBe(uniqueUsername);
  });

  it('POST /api/v1/users rejects duplicate username', async () => {
    const duplicateUsername = `dup-${Date.now()}`;
    await request(app.getHttpServer())
      .post('/api/v1/users')
      .send({ username: duplicateUsername, password: 'secret123' })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/v1/users')
      .send({ username: duplicateUsername, password: 'secret123' })
      .expect(409);
  });

  it('POST /api/v1/orders creates order in pending status', async () => {
    const productId = await createProduct('SKU-ORDER-OK');
    await upsertInventory(productId, 5);

    const response = await request(app.getHttpServer())
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ productId, quantity: 2 }],
      })
      .expect(201);

    expect(response.body.data.status).toBe('PENDING');
  });

  it('POST /api/v1/orders/:id/reserve reserves stock', async () => {
    const productId = await createProduct('SKU-ORDER-RESERVE');
    await upsertInventory(productId, 5);

    const orderResponse = await request(app.getHttpServer())
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ productId, quantity: 2 }],
      })
      .expect(201);

    const orderId = orderResponse.body.data.id as string;

    const reserveResponse = await request(app.getHttpServer())
      .post(`/api/v1/orders/${orderId}/reserve`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(reserveResponse.body.data.status).toBe('RESERVED');

    const inventory = await db
      .collection('inventories')
      .findOne({ productId: new ObjectId(productId) });
    expect(inventory?.stockAvailable).toBe(3);
  });

  it('POST /api/v1/orders/:id/reserve rejects when stock is insufficient', async () => {
    const productId = await createProduct('SKU-ORDER-NO');
    await upsertInventory(productId, 1);

    const orderResponse = await request(app.getHttpServer())
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ productId, quantity: 2 }],
      })
      .expect(201);

    const orderId = orderResponse.body.data.id as string;

    await request(app.getHttpServer())
      .post(`/api/v1/orders/${orderId}/reserve`)
      .set('Authorization', `Bearer ${token}`)
      .expect(409);

    const inventory = await db
      .collection('inventories')
      .findOne({ productId: new ObjectId(productId) });
    expect(inventory?.stockAvailable).toBe(1);
  });
});
