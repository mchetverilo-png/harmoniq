import { NotFoundException, Param, ParseUUIDPipe } from '@nestjs/common';

/** id з адреси. Якщо це взагалі не id, то такого запису точно немає. */
export const IdParam = (name = 'id') =>
  Param(
    name,
    new ParseUUIDPipe({ exceptionFactory: () => new NotFoundException() }),
  );
