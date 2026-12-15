import { useEffect, useRef, type RefObject } from 'react'

export type ModalKeyboardOptions = {
    /** Default true. When false the modal is not registered. */
    enabled?: boolean
    /** Called on Escape. */
    onEscape?: () => void
    /** Dialog hotkeys. Return true when handled (preventDefault is applied). */
    onKeyDown?: (e: KeyboardEvent) => boolean | void
    /** Default true. Focus the first [data-autofocus], else first input, else default button. */
    autoFocus?: boolean
}

type Entry = {
    root: RefObject<HTMLElement | null>
    opts: { current: ModalKeyboardOptions }
}

const FOCUSABLE =
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const stack: Entry[] = []

function listFocusable(root: HTMLElement): HTMLElement[] {
    return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => {
        if (el.getAttribute('tabindex') === '-1') return false
        if (el.getAttribute('aria-hidden') === 'true') return false
        const style = window.getComputedStyle(el)
        return style.visibility !== 'hidden' && style.display !== 'none'
    })
}

function activeButtonIn(root: HTMLElement): HTMLButtonElement | null {
    const a = document.activeElement
    return a instanceof HTMLButtonElement && root.contains(a) ? a : null
}

function onKeyDown(e: KeyboardEvent) {
    const top = stack[stack.length - 1]
    const root = top?.root.current
    if (!top || !root) return
    if (e.isComposing) return
    const opts = top.opts.current
    const stop = () => e.stopImmediatePropagation()
    const plain = !e.ctrlKey && !e.altKey && !e.metaKey
    const active = document.activeElement as HTMLElement | null

    if (e.key === 'Escape') {
        e.preventDefault()
        stop()
        opts.onEscape?.()
        return
    }

    if (e.key === 'Tab') {
        e.preventDefault()
        stop()
        const list = listFocusable(root)
        if (list.length === 0) return
        const idx = active ? list.indexOf(active) : -1
        let next: number
        if (idx < 0) next = e.shiftKey ? list.length - 1 : 0
        else next = (idx + (e.shiftKey ? -1 : 1) + list.length) % list.length
        list[next].focus()
        return
    }

    if (e.key === 'Enter' && plain) {
        stop()
        const btn = activeButtonIn(root)
        if (btn) {
            e.preventDefault()
            if (!btn.disabled) btn.click()
            return
        }
        if (active instanceof HTMLTextAreaElement) return
        e.preventDefault()
        root.querySelector<HTMLElement>('[data-default="true"]:not(:disabled)')?.click()
        return
    }

    if ((e.key === ' ' || e.code === 'Space') && plain) {
        const btn = activeButtonIn(root)
        if (btn) {
            e.preventDefault()
            stop()
            if (!e.repeat && !btn.disabled) btn.click()
            return
        }
    }

    if (
        (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') &&
        plain &&
        !e.shiftKey
    ) {
        const btn = activeButtonIn(root)
        const row = btn?.parentElement
        if (btn && row) {
            const siblings = Array.from(row.children).filter(
                (c): c is HTMLButtonElement => c instanceof HTMLButtonElement && !c.disabled && c.tabIndex >= 0
            )
            const i = siblings.indexOf(btn)
            if (i >= 0 && siblings.length > 1) {
                const dir = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1
                e.preventDefault()
                stop()
                siblings[(i + dir + siblings.length) % siblings.length].focus()
                return
            }
        }
    }

    if (opts.onKeyDown?.(e) === true) e.preventDefault()
    else if (/^F([1-9]|10)$/.test(e.key) && plain && !e.shiftKey) e.preventDefault()
    stop()
}

function onKeyUp(e: KeyboardEvent) {
    const top = stack[stack.length - 1]
    const root = top?.root.current
    if (!root) return
    if ((e.key === ' ' || e.code === 'Space') && activeButtonIn(root)) {
        // Prevent the browser's synthesized click after keydown already clicked.
        e.preventDefault()
    }
}

function register(entry: Entry) {
    if (stack.length === 0) {
        window.addEventListener('keydown', onKeyDown, true)
        window.addEventListener('keyup', onKeyUp, true)
    }
    stack.push(entry)
}

function unregister(entry: Entry) {
    const i = stack.indexOf(entry)
    if (i >= 0) stack.splice(i, 1)
    if (stack.length === 0) {
        window.removeEventListener('keydown', onKeyDown, true)
        window.removeEventListener('keyup', onKeyUp, true)
    }
}

/** True while any modal registered with useModalKeyboard is open. */
export function isModalKeyboardActive(): boolean {
    return stack.length > 0
}

/**
 * Turbo Vision / Windows style modal keyboard handling, centralized in one
 * window capture listener owned by the topmost modal:
 * Enter on a button clicks it, Enter elsewhere clicks [data-default="true"],
 * Space clicks a focused button, Esc calls onEscape, Tab cycles inside the root,
 * arrows move focus along a button row. Every key is kept from reaching the
 * rest of the application.
 */
export function useModalKeyboard(rootRef: RefObject<HTMLElement | null>, options: ModalKeyboardOptions = {}) {
    const optsRef = useRef(options)
    optsRef.current = options
    const enabled = options.enabled !== false
    const autoFocus = options.autoFocus !== false

    useEffect(() => {
        if (!enabled) return
        const entry: Entry = { root: rootRef, opts: optsRef }
        register(entry)
        let timer: number | undefined
        if (autoFocus) {
            timer = window.setTimeout(() => {
                const root = rootRef.current
                if (!root || root.contains(document.activeElement)) return
                const usable = (el: HTMLElement | null) => (el && !(el as HTMLButtonElement).disabled ? el : null)
                const initial =
                    usable(root.querySelector<HTMLElement>('[data-autofocus]')) ??
                    usable(
                        root.querySelector<HTMLElement>(
                            'input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled])'
                        )
                    ) ??
                    root.querySelector<HTMLElement>('[data-default="true"]:not(:disabled)') ??
                    listFocusable(root)[0]
                initial?.focus()
            }, 0)
        }
        return () => {
            unregister(entry)
            if (timer !== undefined) window.clearTimeout(timer)
        }
    }, [enabled, autoFocus, rootRef])
}
