import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  const origin = process.env.FRONTEND_ORIGIN;
  if (origin) app.enableCors({ origin: origin.split(',') });

  // When the frontend has been built next to the API, one process serves both.
  const frontendDir = join(__dirname, '..', '..', 'frontend', 'dist');
  if (existsSync(frontendDir)) {
    app.useStaticAssets(frontendDir, { index: false, dotfiles: 'allow' });
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      if (req.path.startsWith('/api') || req.path.includes('.')) return next();
      res.sendFile(join(frontendDir, 'index.html'), (error) => {
        if (error) next();
      });
    });
  }

  await app.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
}

void bootstrap();
