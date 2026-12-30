import { MongoMemoryServer } from 'mongodb-memory-server-core';

/**
 * A real MongoDB for the integration tests, gone when they end. The first run
 * downloads it. A replica set is not needed: nothing here uses transactions.
 */
const startMongo = async () => {
  const server = await MongoMemoryServer.create();
  process.env.TEST_MONGODB_ORIGIN = server.getUri();
  return () => server.stop();
};

export default startMongo;
