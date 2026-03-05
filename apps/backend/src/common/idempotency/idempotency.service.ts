import { Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { QueryFailedError } from 'typeorm';
import { IdempotencyRepository } from './idempotency.repository';
import { CustomHttpException } from '@/common/errors/http-exception';
import { errors } from '@/common/errors/error-messages';

@Injectable()
export class IdempotencyService {
  constructor(private readonly repository: IdempotencyRepository) {}

  async execute<T = unknown>(
    params: {
      key: string;
      userId: string;
      route: string;
      body: unknown;
      handler: () => Promise<{ status: number; body: T }>;
    },
  ): Promise<{ status: number; body: T; reused: boolean }> {
    const requestHash = this.hashRequest(params.body);

    const existing = await this.repository.findByKey(
      params.key,
      params.userId,
      params.route,
    );

    if (existing) {
      this.ensureSamePayload(existing.requestHash, requestHash);
      if (!existing.statusCode) {
        throw new CustomHttpException({
          ...errors.general.conflict,
          message: {
            en: 'Idempotency key is still being processed',
            es: 'Idempotency key se encuentra en procesamiento',
          },
        });
      }
      return {
        status: existing.statusCode ?? 200,
        body: (existing.responseBody ?? {}) as T,
        reused: true,
      };
    }

    let record: { _id: string; requestHash: string } | null = null;
    try {
      record = await this.repository.create({
        key: params.key,
        userId: params.userId,
        route: params.route,
        requestHash,
      });
    } catch (error) {
      const postgresError = error as QueryFailedError & {
        driverError?: { code?: string };
      };
      if (postgresError.driverError?.code === '23505') {
        const cached = await this.repository.findByKey(
          params.key,
          params.userId,
          params.route,
        );
        if (cached) {
          this.ensureSamePayload(cached.requestHash, requestHash);
          if (!cached.statusCode) {
            throw new CustomHttpException({
              ...errors.general.conflict,
              message: {
                en: 'Idempotency key is still being processed',
                es: 'Idempotency key se encuentra en procesamiento',
              },
            });
          }
          return {
            status: cached.statusCode ?? 200,
            body: (cached.responseBody ?? {}) as T,
            reused: true,
          };
        }
      }
      throw error;
    }

    const result = await params.handler();
    if (record) {
      const responseBody =
        typeof result.body === 'object' && result.body !== null
          ? (result.body as Record<string, unknown>)
          : { value: result.body } as Record<string, unknown>;

      await this.repository.saveResult(
        record._id,
        result.status,
        responseBody,
      );
    }

    return { ...result, reused: false };
  }

  private hashRequest(body: unknown): string {
    const normalized = body ? JSON.stringify(body) : '';
    return createHash('sha256').update(normalized).digest('hex');
  }

  private ensureSamePayload(existingHash: string, incomingHash: string) {
    if (existingHash !== incomingHash) {
      throw new CustomHttpException({
        ...errors.general.conflict,
        message: {
          en: 'Idempotency key already used with different payload',
          es: 'Idempotency key ya fue usado con un payload diferente',
        },
      });
    }
  }
}
