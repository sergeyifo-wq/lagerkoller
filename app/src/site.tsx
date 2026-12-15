/// <reference types="vite/client" />
import type {ComponentPropsWithRef} from 'react'
import {webPath} from './webPath.ts'

declare global {
  interface Window {
    WL_ART?: Record<string,string>
    WL_ASSET?: (path:string)=>string
  }
}

const local = location.protocol === 'file:'
export const isGame = local
  ? location.search === '?spiel'
  : /\/spiel(?:\/(?:index\.html)?)?$/.test(location.pathname)
export const onPages = !local && import.meta.env.MODE === 'pages'

export function siteUrl(url:string) {
  if (!local) return webPath(url,import.meta.env.BASE_URL)
  if (url.startsWith('/spiel')) return '?spiel' + url.slice(6)
  if (url.startsWith('/lernen')) return '?lernen' + url.slice(7)
  if (url.startsWith('/buch/') || url==='/lizenzen.txt') return window.WL_ASSET?.(url) ?? '.' + url
  return window.WL_ART?.[url] ?? url
}

export function SiteLink({href,...props}:ComponentPropsWithRef<'a'>) {
  return <a {...props} href={href && siteUrl(href)}/>
}
export function SiteImage({src,...props}:ComponentPropsWithRef<'img'>) {
  return <img {...props} src={src && siteUrl(src)}/>
}
