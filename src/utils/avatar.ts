import type { Persona } from '@/types'

/**
 * 人物头像地址：public/avatars/<key>.svg
 * 使用 BASE_URL 拼接，方便整站改到任意子路径部署。
 */
export function avatarUrl(persona: Pick<Persona, 'key'>): string {
  return `${import.meta.env.BASE_URL}avatars/${persona.key}.svg`
}
