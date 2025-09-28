import { PrismaClient } from '@prisma/client';

import { createExpressServer } from './core/http/server';

async function main(): Promise<void> {
  const port = process.env.API_PORT ?? '4000';
  const prisma = new PrismaClient();
  const expressServer = await createExpressServer(prisma);

  expressServer.listen({ port }, () => {
    console.log(`Server ready at http://localhost:${port}`);
  });
}

export default main;

main();
