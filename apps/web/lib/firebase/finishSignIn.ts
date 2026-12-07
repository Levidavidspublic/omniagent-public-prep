export function storedEmailRejected(stored: string): {
  needsEmail: true;
  email: string;
  status: string;
} {
  return {
    needsEmail: true,
    email: stored,
    status: "The sign-in link was rejected. Type the same email.",
  };
}
