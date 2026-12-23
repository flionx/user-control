// todo: add types
export const getUserStatus = (user: { isBlocked: boolean; isEmailVerified: boolean }) =>
  user.isBlocked ? "blocked" : user.isEmailVerified ? "active" : "unverified";
