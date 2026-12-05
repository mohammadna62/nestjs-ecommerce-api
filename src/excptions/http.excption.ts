import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();

    const request = ctx.getRequest();
    const response = ctx.getResponse();

    const status = exception.getStatus();
    const exceptionResponse :any = exception.getResponse();
    const message = exceptionResponse.message || exceptionResponse


    

    response.status(status).json({
      success: false,
      statusCode: status,
      message,
      timestamp: new Date().toString(),
      path: request.url,
    });
  }
}
