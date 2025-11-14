import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Extracts the current user ID from JWT payload
 * Usage: async myMethod(@CurrentUser() userId: string)
 */
export const CurrentUser = createParamDecorator((data: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest();
  return request.user?.id;
});
