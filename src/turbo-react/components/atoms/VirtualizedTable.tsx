import {
    KeyboardEvent,
    ReactNode,
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from 'react'
import styles from './VirtualizedTable.module.css'
import usePalette from '../../hooks/usePalette'
import { TPaletteProvider } from '../providers'
import { TTableColumnProps, TVirtualizedTableProps } from './types'

const OVERSCAN = 3

/**
 * Table for long lists: only the rows in (or near) the viewport are in the
 * DOM. Rows have a fixed height (measured from a hidden probe row, so it
 * follows the font size). The selection is controlled (`selectedIndex` /
 * `onSelect`): the arrow keys move it and the table scrolls only to keep the
 * selected row visible.
 *
 * Rows are fetched on demand through `getRow(index)`, so `count` / `getRow`
 * may be backed by a mutable store with thousands of entries.
 */
export function TVirtualizedTable<T extends object>(
    p: TVirtualizedTableProps<T>
) {
    const plt = usePalette(styles, p)
    const rootRef = useRef<HTMLDivElement>(null)
    const bodyRef = useRef<HTMLDivElement>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    const [rowH, setRowH] = useState(20)
    const [viewH, setViewH] = useState(0)
    const [scrollTop, setScrollTop] = useState(0)
    const [sbWidth, setSbWidth] = useState(0)

    const count = p.count
    const sel =
        count === 0 ? -1 : Math.min(Math.max(p.selectedIndex, 0), count - 1)
    const selRef = useRef(sel)
    selRef.current = sel
    const propsRef = useRef(p)
    propsRef.current = p

    // Measure in layout pixels (offset*), not getBoundingClientRect: an
    // ancestor may be scaled by a zoom-in animation.
    useLayoutEffect(() => {
        const body = bodyRef.current
        if (!body) return
        const measure = () => {
            const h = probeRef.current?.offsetHeight ?? 0
            if (h > 0) setRowH(h)
            setViewH(body.clientHeight)
            setSbWidth(body.offsetWidth - body.clientWidth)
        }
        measure()
        const ro = new ResizeObserver(measure)
        ro.observe(body)
        if (probeRef.current) ro.observe(probeRef.current)
        return () => ro.disconnect()
    }, [])

    // Keep the selected row visible, scrolling only when it is not.
    useLayoutEffect(() => {
        const body = bodyRef.current
        if (!body || sel < 0 || viewH <= 0) return
        const top = sel * rowH
        const bottom = top + rowH
        if (top < body.scrollTop) body.scrollTop = top
        else if (bottom > body.scrollTop + viewH) {
            body.scrollTop = bottom - viewH
        }
    }, [sel, rowH, viewH])

    useEffect(() => {
        if (p.focusToken) rootRef.current?.focus({ preventScroll: true })
    }, [p.focusToken])

    const move = useCallback((to: number) => {
        const { count, onSelect } = propsRef.current
        if (count === 0) return
        const next = Math.min(Math.max(to, 0), count - 1)
        if (next !== selRef.current) onSelect?.(next)
    }, [])

    // Capture phase: keys handled here never reach the form's own handlers
    // (e.g. Enter -> default button).
    function onKeyDownCapture(e: KeyboardEvent) {
        if (e.ctrlKey || e.metaKey || e.altKey) return
        const page = Math.max(1, Math.floor(viewH / rowH) - 1)
        let handled = true
        if (p.onKey?.(e)) {
            // handled by the owner
        } else {
            switch (e.key) {
                case 'ArrowDown':
                    move(selRef.current + 1)
                    break
                case 'ArrowUp':
                    move(selRef.current - 1)
                    break
                case 'PageDown':
                    move(selRef.current + page)
                    break
                case 'PageUp':
                    move(selRef.current - page)
                    break
                case 'Home':
                    move(0)
                    break
                case 'End':
                    move(count - 1)
                    break
                case 'Enter':
                    if (selRef.current >= 0) p.onOpen?.(selRef.current)
                    break
                default:
                    handled = false
            }
        }
        if (handled) {
            e.preventDefault()
            e.stopPropagation()
        }
    }

    const first = Math.max(0, Math.floor(scrollTop / rowH) - OVERSCAN)
    const last = Math.min(
        count - 1,
        Math.ceil((scrollTop + viewH) / rowH) + OVERSCAN
    )
    const template = p.columns.map(columnWidth).join(' ')
    const rows: ReactNode[] = []
    for (let i = first; i <= last; i++) {
        const row = p.getRow(i)
        rows.push(
            <div
                key={p.rowKey ? p.rowKey(row, i) : i}
                className={plt.styles(styles.row, {
                    [styles.alt]: !!p.striped && i % 2 === 1,
                    [styles.selected]: i === sel,
                })}
                style={{
                    top: i * rowH,
                    height: rowH,
                    gridTemplateColumns: template,
                }}
                onClick={() => {
                    p.onSelect?.(i)
                    rootRef.current?.focus({ preventScroll: true })
                }}
                onDoubleClick={() => p.onOpen?.(i)}
            >
                {p.columns.map((c) => (
                    <div
                        key={c.id}
                        className={styles.cell}
                        style={{ textAlign: c.align }}
                    >
                        {cellValue(c, row)}
                    </div>
                ))}
            </div>
        )
    }

    return (
        <TPaletteProvider palette={plt.palette}>
            <div
                ref={rootRef}
                tabIndex={0}
                className={plt.styles(styles.vt, p.className ?? '')}
                style={p.style}
                onKeyDownCapture={onKeyDownCapture}
            >
                {!p.hideHeader && (
                    <div
                        className={styles.header}
                        style={{
                            gridTemplateColumns: template,
                            paddingRight: sbWidth,
                        }}
                    >
                        {p.columns.map((c, idx) => (
                            <div
                                key={c.id}
                                className={plt.styles(styles.cell, {
                                    [styles.ptr]: !!p.onHeaderClick,
                                })}
                                style={{ textAlign: c.align }}
                                onClick={() => p.onHeaderClick?.(c, idx)}
                            >
                                {c.caption ?? c.id}
                                {c.sortIcon === 'up'
                                    ? ' ↑'
                                    : c.sortIcon === 'down'
                                    ? ' ↓'
                                    : ''}
                            </div>
                        ))}
                    </div>
                )}
                <div
                    ref={bodyRef}
                    className={styles.body}
                    onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
                >
                    <div
                        ref={probeRef}
                        className={plt.styles(styles.row, styles.probe)}
                        aria-hidden
                    >
                        X
                    </div>
                    {count === 0 ? (
                        <div className={styles.empty}>{p.emptyText}</div>
                    ) : (
                        <div
                            className={styles.spacer}
                            style={{ height: count * rowH }}
                        >
                            {rows}
                        </div>
                    )}
                </div>
            </div>
        </TPaletteProvider>
    )
}

function columnWidth<T extends object>(c: TTableColumnProps<T>): string {
    if (c.width === undefined) return 'minmax(0, 1fr)'
    return typeof c.width === 'number' ? `${c.width}px` : c.width
}

function cellValue<T extends object>(
    c: TTableColumnProps<T>,
    row: T
): ReactNode {
    const d = c.data ?? c.id
    if (typeof d === 'function') return d(row)
    if (typeof d === 'string') {
        const raw = (row as Record<string, unknown>)[d]
        if (c.onFormat) return c.onFormat(raw)
        return raw === undefined || raw === null ? '' : String(raw)
    }
    return d
}
