import compression from '@fastify/compress';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { AppModule } from './app.module';
import { ErrorInterceptor } from './middlewares/interceptors/error.interceptor';
import { createDocument, preAuthenticationDocs } from './swagger';

import { GrpcOptions, Transport } from "@nestjs/microservices";
import { join, resolve } from 'path';
import { SERVICES } from './providers/grpc/grpc.constants';
import { loadSecretsToProcessEnv } from './utils';

async function bootstrap() {
    await loadSecretsToProcessEnv();
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(
      {
        bodyLimit: 104857600, // 100 MB in bytes
        logger: {
          transport: {
            target: 'pino-pretty',
            options: {
              translateTime: 'SYS:standard',
            },
          },
        },
      }
    ),
  );

  // Register the compression await app.register(compression, { encodings: ['gzip', 'deflate'] });
  await app.register(compression, { encodings: ['gzip', 'deflate'] });

  // Global configurations
  app.useGlobalPipes(
    new ValidationPipe({ transform: true, stopAtFirstError: true }),
  );

  app.enableCors({
    origin: '*',
    allowedHeaders: [
      'X-Requested-With',
      'X-HTTP-Method-Override',
      'Content-Type',
      'Accept',
      'Observe',
      'deviceId',
      'deviceType',
      'language',
      'timeZone',
      'Authorization',
      '*',
    ],
    methods: 'GET,PUT,POST,DELETE,UPDATE,PATCH',
  });

  // Listen on configured port
  const configService = app.get(ConfigService);
  const port = configService.get('PORT');
  const serviceUrl = configService.get('SERVICE_URL');
  const serviceName = configService.get('SERVICE_NAME')

  app.setGlobalPrefix(`/${serviceName.toLowerCase()}/api/v1`);

  app.useGlobalInterceptors(new ErrorInterceptor());

  app.useStaticAssets({
    root: join(__dirname, '../uploads'),
  });

  // app.setViewEngine({
  //   engine: {
  //     handlebars: require('handlebars'),
  //   },
  //   templates: join(__dirname, 'views'),
  // });

  // Swagger setup
  createDocument(app);
  preAuthenticationDocs(app);

  // Grpc connection 
  console.log(serviceName)
  const [name, pkg, protoFileName] = SERVICES[serviceName];

  console.log(configService.get('GRPC')[serviceName])
  app.connectMicroservice<GrpcOptions>({
    transport: Transport.GRPC,
    options: {
      url: configService.get('GRPC')[serviceName],
      package: pkg,
      protoPath: resolve(__dirname, `./proto/${protoFileName}`),
      channelOptions: {
        'grpc.keepalive_time_ms': 30000,
        'grpc.keepalive_timeout_ms': 10000,
        'grpc.keepalive_permit_without_calls': 1,
        'grpc.http2.max_pings_without_data': 0,
        'grpc.enable_retries': 1,
        'grpc.max_reconnect_backoff_ms': 2000,
      },
    }
  })
  await app.startAllMicroservices();

  await app.listen(port, '0.0.0.0');

  console.log(`SERVER RUNNING ON ${serviceUrl}`);
}
bootstrap();