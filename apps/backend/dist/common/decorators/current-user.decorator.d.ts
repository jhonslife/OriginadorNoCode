/**
 * Extracts the current user ID from JWT payload
 * Usage: async myMethod(@CurrentUser() userId: string)
 */
export declare const CurrentUser: (...dataOrPipes: unknown[]) => ParameterDecorator;
