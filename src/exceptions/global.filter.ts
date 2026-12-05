import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest();
    const response = ctx.getResponse();

    let status = 500;
    let message = 'An Error Occurred : Contact  a system administrator';

    if (exception instanceof HttpException) {
      status = exception.getStatus();

      const exceptionResponse: any = exception.getResponse();
      message = exceptionResponse.message || exceptionResponse;
    } else {
      message = exception.message;
    }
    response.status(status).json({
      success: false,
      statusCode: status,
      message,
      timestamp: new Date().toString(),
      path: request.url,
    });
  }
}
