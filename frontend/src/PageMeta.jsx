import { useEffect } from 'react'
import { content } from './content'

export default function PageMeta({ title, description = content.intro, image = '/images/room.jpg' }) {
  useEffect(() => {
    document.title = title + ' — ' + content.brand
    document.querySelector('meta[name="description"]').content = description
    document.querySelector('meta[property="og:title"]').content = document.title
    document.querySelector('meta[property="og:description"]').content = description
    document.querySelector('meta[property="og:image"]').content = new URL(image, location.origin).href
  }, [title, description, image])

  return null
}
