import type {ReactNode} from 'react'

const inlinePattern = /(\*\*[^*]+\*\*|`[^`]+`|!\[[^\]]*\]\([^)]+\))/g
const imageTagPattern = /<img\b[^>]*>/gi

type Image = {src: string; alt: string}

function readAttribute(tag: string, name: string): string {
  const match =
    tag.match(new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, 'i')) ??
    tag.match(new RegExp(`\\b${name}\\s*=\\s*'([^']*)'`, 'i'))
  return match?.[1] ?? ''
}

function htmlImages(block: string): Image[] {
  return (block.match(imageTagPattern) ?? [])
    .map(tag => ({src: readAttribute(tag, 'src'), alt: readAttribute(tag, 'alt')}))
    .filter(image => image.src.length > 0)
}

function markdownImage(part: string): Image | null {
  const match = part.match(/^!\[([^\]]*)\]\(([^)]+)\)$/)
  if (!match) {
    return null
  }
  return {src: match[2], alt: match[1]}
}

function renderInline(text: string): ReactNode[] {
  return text
    .split(inlinePattern)
    .filter(Boolean)
    .map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index}>{renderInline(part.slice(2, -2))}</strong>
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={index}>{part.slice(1, -1)}</code>
      }
      const image = markdownImage(part)
      if (image) {
        return <img className="md-inline-image" key={index} src={image.src} alt={image.alt} />
      }
      return part
    })
}

function gallery(images: Image[], key: string | number): ReactNode {
  return (
    <div className="md-gallery" key={key}>
      {images.map(image => (
        <img key={image.src} src={image.src} alt={image.alt} loading="lazy" />
      ))}
    </div>
  )
}

export function Markdown({text}: {text: string}) {
  return (
    <>
      {text.split(/\n{2,}/).map((block, index) => {
        const images = htmlImages(block)
        if (images.length > 0) {
          return gallery(images, index)
        }
        const lines = block.split('\n').filter(Boolean)
        if (lines.length > 0 && lines.every(line => line.startsWith('- '))) {
          return (
            <ul key={index}>
              {lines.map((line, itemIndex) => (
                <li key={itemIndex}>{renderInline(line.slice(2))}</li>
              ))}
            </ul>
          )
        }
        return <p key={index}>{renderInline(lines.join(' '))}</p>
      })}
    </>
  )
}
