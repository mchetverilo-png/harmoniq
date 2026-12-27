import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SessionCookie } from './session-cookie.js';
import { Session } from './session.entity.js';
import { SessionsService } from './sessions.service.js';

// глобальний, бо сесію перевіряють приватні маршрути в усіх модулях
@Global()
@Module({
  imports: [TypeOrmModule.forFeature([Session])],
  providers: [SessionsService, SessionCookie],
  exports: [SessionsService, SessionCookie],
})
export class SessionsModule {}
