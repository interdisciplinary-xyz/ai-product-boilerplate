export const CREATE_BRIEF = `mutation CreateBrief($notes: String!) {
  createBrief(notes: $notes) { ok code field id }
}`;

export const DELETE_BRIEF = `mutation DeleteBrief($id: ID!) {
  deleteBrief(id: $id) { ok code field }
}`;

export const BRIEFS = `query Briefs($before: String) {
  briefs(before: $before) { items { id title summary createdAt } next }
}`;
