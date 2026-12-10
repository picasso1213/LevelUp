import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Blog from './Blog.jsx'

describe('<Blog />', () => {
  it('muestra el video embebido con título accesible', () => {
    render(<Blog />)
    const video = screen.getByTitle(/último tráiler/i)
    expect(video.tagName).toBe('IFRAME')
    expect(video.getAttribute('src')).toContain('youtube-nocookie.com/embed/')
  })
})