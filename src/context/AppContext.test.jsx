import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { AppProvider, useAppContext } from './AppContext'

// Mock storage to avoid real localStorage in tests
vi.mock('../utils/storage', () => ({
  getItem: vi.fn(() => null),
  setItem: vi.fn(() => true),
  removeItem: vi.fn(() => true),
}))

function TestConsumer({ selector }) {
  const { state, dispatch } = useAppContext()
  return (
    <div>
      <span data-testid="value">{JSON.stringify(selector(state))}</span>
      <button
        data-testid="dispatch"
        onClick={() => dispatch({ type: '__TEST__' })}
      />
    </div>
  )
}

function renderWithProvider(selector) {
  let dispatchRef
  function Wrapper() {
    const { dispatch } = useAppContext()
    dispatchRef = dispatch
    return <TestConsumer selector={selector} />
  }
  const utils = render(
    <AppProvider>
      <Wrapper />
    </AppProvider>
  )
  return { ...utils, getDispatch: () => dispatchRef }
}

describe('AppContext initial state', () => {
  it('has null user by default', () => {
    render(
      <AppProvider>
        <TestConsumer selector={(s) => s.user} />
      </AppProvider>
    )
    expect(screen.getByTestId('value').textContent).toBe('null')
  })

  it('has light theme by default', () => {
    render(
      <AppProvider>
        <TestConsumer selector={(s) => s.theme} />
      </AppProvider>
    )
    expect(screen.getByTestId('value').textContent).toBe('"light"')
  })

  it('has notificationsEnabled true by default', () => {
    render(
      <AppProvider>
        <TestConsumer selector={(s) => s.notificationsEnabled} />
      </AppProvider>
    )
    expect(screen.getByTestId('value').textContent).toBe('true')
  })

  it('has empty history by default', () => {
    render(
      <AppProvider>
        <TestConsumer selector={(s) => s.history} />
      </AppProvider>
    )
    expect(screen.getByTestId('value').textContent).toBe('[]')
  })

  it('has assistantStatus ready by default', () => {
    render(
      <AppProvider>
        <TestConsumer selector={(s) => s.assistantStatus} />
      </AppProvider>
    )
    expect(screen.getByTestId('value').textContent).toBe('"ready"')
  })
})

describe('AppContext reducer actions', () => {
  function DispatchTester({ action, selector }) {
    const { state, dispatch } = useAppContext()
    return (
      <div>
        <span data-testid="value">{JSON.stringify(selector(state))}</span>
        <button data-testid="btn" onClick={() => dispatch(action)} />
      </div>
    )
  }

  it('SET_USER updates user', () => {
    const user = { name: 'Alice', email: 'alice@example.com' }
    render(
      <AppProvider>
        <DispatchTester
          action={{ type: 'SET_USER', payload: user }}
          selector={(s) => s.user}
        />
      </AppProvider>
    )
    act(() => screen.getByTestId('btn').click())
    expect(JSON.parse(screen.getByTestId('value').textContent)).toEqual(user)
  })

  it('LOGOUT clears user', () => {
    render(
      <AppProvider>
        <DispatchTester
          action={{ type: 'LOGOUT' }}
          selector={(s) => s.user}
        />
      </AppProvider>
    )
    act(() => screen.getByTestId('btn').click())
    expect(screen.getByTestId('value').textContent).toBe('null')
  })

  it('SET_THEME updates theme', () => {
    render(
      <AppProvider>
        <DispatchTester
          action={{ type: 'SET_THEME', payload: 'dark' }}
          selector={(s) => s.theme}
        />
      </AppProvider>
    )
    act(() => screen.getByTestId('btn').click())
    expect(screen.getByTestId('value').textContent).toBe('"dark"')
  })

  it('SET_NOTIFICATIONS updates notificationsEnabled', () => {
    render(
      <AppProvider>
        <DispatchTester
          action={{ type: 'SET_NOTIFICATIONS', payload: false }}
          selector={(s) => s.notificationsEnabled}
        />
      </AppProvider>
    )
    act(() => screen.getByTestId('btn').click())
    expect(screen.getByTestId('value').textContent).toBe('false')
  })

  it('SET_ASSISTANT_STATUS updates assistantStatus', () => {
    render(
      <AppProvider>
        <DispatchTester
          action={{ type: 'SET_ASSISTANT_STATUS', payload: 'processing' }}
          selector={(s) => s.assistantStatus}
        />
      </AppProvider>
    )
    act(() => screen.getByTestId('btn').click())
    expect(screen.getByTestId('value').textContent).toBe('"processing"')
  })

  it('ADD_HISTORY prepends entry', () => {
    const entry = { id: '1', prompt: 'test', responseType: 'text', timestamp: 1000, preview: 'hi', fullResponse: { kind: 'text', data: 'hi' } }
    render(
      <AppProvider>
        <DispatchTester
          action={{ type: 'ADD_HISTORY', payload: entry }}
          selector={(s) => s.history}
        />
      </AppProvider>
    )
    act(() => screen.getByTestId('btn').click())
    const history = JSON.parse(screen.getByTestId('value').textContent)
    expect(history).toHaveLength(1)
    expect(history[0].id).toBe('1')
  })

  it('DELETE_HISTORY removes entry by id', () => {
    function MultiDispatch() {
      const { state, dispatch } = useAppContext()
      return (
        <div>
          <span data-testid="value">{JSON.stringify(state.history)}</span>
          <button
            data-testid="add"
            onClick={() =>
              dispatch({
                type: 'ADD_HISTORY',
                payload: { id: 'abc', prompt: 'p', responseType: 'text', timestamp: 1, preview: 'x', fullResponse: null },
              })
            }
          />
          <button
            data-testid="delete"
            onClick={() => dispatch({ type: 'DELETE_HISTORY', payload: 'abc' })}
          />
        </div>
      )
    }
    render(
      <AppProvider>
        <MultiDispatch />
      </AppProvider>
    )
    act(() => screen.getByTestId('add').click())
    act(() => screen.getByTestId('delete').click())
    expect(JSON.parse(screen.getByTestId('value').textContent)).toHaveLength(0)
  })
})

describe('useAppContext hook', () => {
  it('throws when used outside AppProvider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<TestConsumer selector={(s) => s.user} />)).toThrow(
      'useAppContext must be used within an AppProvider'
    )
    spy.mockRestore()
  })
})
