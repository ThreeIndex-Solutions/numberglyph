import { describe, expect, it } from 'vitest'
import { DIRECTION, PHASE, ROUNDS, STEP, SYMBOL_COUNT } from '@/constants/game.js'
import { codesFor, nextStep } from '@/engine/deck.js'
import { ACTION, createInitialState, gameReducer, isGameState } from '@/hooks/gameReducer.js'

const playing = () => gameReducer(createInitialState(42), { type: ACTION.START })
const answer = (symbol, round = 0, seed = 42) => ({
  type: ACTION.ANSWER,
  payload: { symbol, round, seed },
})

describe('gameReducer', () => {
  it('starts a game from the intro only', () => {
    const state = playing()
    expect(state.phase).toBe(PHASE.PLAYING)
    expect(gameReducer(state, { type: ACTION.START })).toBe(state)
  })

  it('records the tapped symbols while playing', () => {
    const state = gameReducer(gameReducer(playing(), answer(2)), answer(0, 1))
    expect(state.answers).toEqual([2, 0])
    expect(state.direction).toBe(DIRECTION.FORWARD)
  })

  it('ignores malformed answers and answers on the intro', () => {
    const state = playing()
    expect(gameReducer(state, answer(5))).toBe(state)
    expect(gameReducer(state, answer('1'))).toBe(state)
    const intro = createInitialState(1)
    expect(gameReducer(intro, answer(1))).toBe(intro)
  })

  it('ignores queued answers from an old card or a previous game', () => {
    const first = gameReducer(playing(), answer(2))
    expect(gameReducer(first, answer(2))).toBe(first)
    expect(gameReducer(first, answer(1, 1, 7))).toBe(first)
    expect(gameReducer(first, answer(1, 1)).answers).toEqual([2, 1])
  })

  it('rejects answers after the reveal and unavailable symbols on extra cards', () => {
    const reveal = codesFor(42).get(1)
    const revealed = { ...playing(), answers: reveal }
    expect(gameReducer(revealed, answer(0, ROUNDS))).toBe(revealed)

    const extra = [...reveal]
    extra[0] = (extra[0] + 1) % SYMBOL_COUNT
    const extraStep = nextStep(42, extra)
    const unavailable = Array.from({ length: SYMBOL_COUNT }, (_, symbol) => symbol).find(
      (symbol) => !extraStep.card.symbols.includes(symbol),
    )
    const state = { ...playing(), answers: extra }
    expect(gameReducer(state, answer(unavailable, extra.length))).toBe(state)
    expect(gameReducer(state, answer(extraStep.card.symbols[0], extra.length))).not.toBe(state)
  })

  it('undoes the last answer, then returns to the intro', () => {
    const one = gameReducer(playing(), answer(1))
    const undone = gameReducer(one, { type: ACTION.BACK })
    expect(undone.answers).toEqual([])
    expect(undone.direction).toBe(DIRECTION.BACKWARD)
    expect(gameReducer(undone, { type: ACTION.BACK }).phase).toBe(PHASE.INTRO)
  })

  it('restores the previous round grid when undoing from round two', () => {
    const seed = 42
    const firstRound = nextStep(seed, [])
    const firstAnswer = firstRound.card.symbolOf.get(17)
    const state = gameReducer(playing(), answer(firstAnswer))

    const undone = gameReducer(state, { type: ACTION.BACK })
    expect(undone.answers).toEqual([])
    expect(undone.direction).toBe(DIRECTION.BACKWARD)
    expect(nextStep(undone.seed, undone.answers)).toEqual(firstRound)
  })

  it.each([false, true])('restores the last card from a reveal (extra: %s)', (mistap) => {
    const answers = [...codesFor(42).get(1)]
    if (mistap) answers[0] = (answers[0] + 1) % SYMBOL_COUNT
    let state = playing()
    for (const [round, symbol] of answers.entries()) {
      state = gameReducer(state, answer(symbol, round))
    }

    if (mistap) {
      const step = nextStep(state.seed, state.answers)
      expect(step.type).toBe(STEP.CARD)
      answers.push(step.card.symbolOf.get(1))
      state = gameReducer(state, answer(answers.at(-1), state.answers.length))
    }

    expect(nextStep(state.seed, state.answers).type).toBe(STEP.REVEAL)
    const previousAnswers = answers.slice(0, -1)
    const undone = gameReducer(state, { type: ACTION.BACK })
    expect(undone.answers).toEqual(previousAnswers)
    expect(nextStep(undone.seed, undone.answers)).toEqual(nextStep(42, previousAnswers))
  })

  it('resets to a fresh game with a new seed', () => {
    const state = gameReducer(gameReducer(playing(), answer(1)), {
      type: ACTION.RESET,
      payload: { seed: 7 },
    })
    expect(state).toEqual(createInitialState(7))
    expect(gameReducer(state, { type: ACTION.RESET, payload: { seed: -1 } })).toBe(state)
  })

  it('validates restored state', () => {
    expect(isGameState(gameReducer(playing(), answer(1)))).toBe(true)
    expect(isGameState({ ...playing(), answers: [7] })).toBe(false)
    expect(isGameState({ ...playing(), phase: 'WON' })).toBe(false)
    expect(isGameState(null)).toBe(false)
  })
})
