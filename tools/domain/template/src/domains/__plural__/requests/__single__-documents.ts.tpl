export const CREATE___SINGLE__ = `mutation Create__Single__($title: String!) {
  create__Single__(title: $title) { ok code field }
}`;

export const DELETE___SINGLE__ = `mutation Delete__Single__($id: ID!) {
  delete__Single__(id: $id) { ok code field }
}`;
