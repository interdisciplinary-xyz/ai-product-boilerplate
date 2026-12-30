import { MongoClient } from 'mongodb';

import { E2E } from './environment';

/** Empties the test database, and refuses to touch any other. */
const prepareDatabase = async () => {
  const name = new URL(E2E.mongoUri).pathname.slice(1);
  if (!name.endsWith('-e2e')) {
    throw new Error(`Refusing to clear "${name}": its name must end in -e2e`);
  }
  const client = new MongoClient(E2E.mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });
  try {
    // Documents only. The running server has already created the indexes.
    const db = client.db(name);
    const collections = await db.listCollections().toArray();
    await Promise.all(
      collections.map((collection) =>
        db.collection(collection.name).deleteMany({})
      )
    );
  } finally {
    await client.close();
  }
};

export default prepareDatabase;
