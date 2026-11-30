export function safeReturnPath(value:string|null) {
  if(!value||!value.startsWith('/')||value.startsWith('//')||/[\\\u0000-\u0020]/.test(value))return '/';
  return value;
}
