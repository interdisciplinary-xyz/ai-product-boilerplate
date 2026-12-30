import type { CollectionBeforeDeleteHook, CollectionSlug } from 'payload';

/**
 * Deleting an account deletes everything it owns, whoever deletes it. It finds
 * the collections by their `owner` field, so a new one is covered without
 * being listed. A collection whose rows must outlive the account needs a
 * decision here.
 */
export const deleteOwnedRows: CollectionBeforeDeleteHook = async ({
  id,
  req,
}) => {
  const owned = req.payload.config.collections.filter(({ flattenedFields }) =>
    flattenedFields.some(({ name }) => name === 'owner')
  );
  for (const { slug } of owned) {
    await req.payload.delete({
      collection: slug as CollectionSlug,
      req,
      where: { owner: { equals: id } },
    });
  }
};
