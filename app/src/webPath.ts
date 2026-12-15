/** The same lesson identifiers work on the root domain and on project Pages. */
export function webPath(url:string,base:string) {
  if (!url.startsWith('/') || url.startsWith('//') || base === '/') return url
  const path = url.slice(1).replace(/^(lernen|spiel)(?=#|$)/, '$1/')
  return base + path
}
