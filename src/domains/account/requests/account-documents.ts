export const SIGN_UP = `mutation SignUp($email: String!, $name: String!, $password: String!) {
  signUp(email: $email, name: $name, password: $password) { ok code field }
}`;

export const SIGN_IN = `mutation SignIn($email: String!, $password: String!) {
  signIn(email: $email, password: $password) { ok code field }
}`;

export const SIGN_OUT = `mutation SignOut { signOut { ok code field } }`;

export const DELETE_ACCOUNT = `mutation DeleteAccount($password: String!) {
  deleteAccount(password: $password) { ok code field }
}`;
