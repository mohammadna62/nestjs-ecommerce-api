import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { tap } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {

  // Before Interceptor
  intercept(context: ExecutionContext, next: CallHandler): any {
    const now = Date.now();
   // Next Interceptor
    return next.handle().pipe(
      tap(() => {
        console.log(`Process Time : ${Date.now() - now} ms`);
      }),
    );
  }
}
