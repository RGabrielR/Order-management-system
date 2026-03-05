import { Module } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Request } from 'express';
import { LoggerModule as PinoLoggerModule } from 'nestjs-pino';

const TRACE_ID_HEADER = 'trace-id';
@Module({
  imports: [
    PinoLoggerModule.forRoot({
      pinoHttp: {
        genReqId: (req) => {
          const id = randomUUID();
          req['trace-id'] = id;
          return id;
        },
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            messageKey: 'message',
          },
        },
        messageKey: 'message',
        autoLogging: false,
        customProps: (req: Request) => ({
          traceId: req[TRACE_ID_HEADER],
        }),
        serializers: {
          req: () => undefined,
          res: () => undefined,
        },
      },
    }),
  ],
})
export class LoggerModule {}
