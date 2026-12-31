import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import RevealPanel from '@/features/game/RevealPanel.jsx'

const { useReducedMotion } = vi.hoisted(() => ({ useReducedMotion: vi.fn() }))
vi.mock('@/hooks/index.js', () => ({ useReducedMotion }))

describe('RevealPanel', () => {
  it.each([
    { reducedMotion: false, content: 'Focusing', stage: 'focusing' },
    { reducedMotion: true, content: 'You are thinking of', stage: 'the result' },
  ])('offers undo during $stage', ({ reducedMotion, content }) => {
    useReducedMotion.mockReturnValue(reducedMotion)
    const html = renderToStaticMarkup(
      createElement(RevealPanel, {
        number: 42,
        sensedSlip: false,
        onBack: vi.fn(),
        onPlayAgain: vi.fn(),
        onRevealChange: vi.fn(),
      }),
    )

    expect(html).toContain(content)
    expect(html).toContain('Undo last tap')
  })
})
