import type { RequestHandler, ParamsDictionary } from 'express-serve-static-core';
import type { z } from 'zod';

export function validateBody<Schema extends z.ZodTypeAny>(
  schema: Schema,
): RequestHandler<ParamsDictionary, unknown, z.infer<Schema>> {
  return (request, _response, next) => {
    const result = schema.safeParse(request.body);
    if (!result.success) {
      next(result.error);
      return;
    }

    request.body = result.data;
    next();
  };
}
