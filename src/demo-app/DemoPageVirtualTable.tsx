import { useCallback, useMemo, useState } from 'react'
import { DemoAppLayout } from './DemoAppLayout'
import {
    TButton,
    THorizLayout,
    TNameValue,
    TRowLayout,
    TTableColumnProps,
    TVirtualizedTable,
    TWindow,
} from '../turbo-react'
import { TPalette } from '../turbo-react/components/types'

type DemoRow = {
    id: number
    name: string
    size: number
    dir: string
}

const NAMES = ['report', 'index', 'notes', 'photo', 'backup', 'main', 'readme']
const EXTS = ['txt', 'tsx', 'png', 'md', 'zip', 'json']
const DIRS = ['C:\\Users\\demo', 'C:\\Projects\\app\\src', 'D:\\Archive\\2026']

/** Rows are computed on demand: nothing is allocated per row up front. */
function makeRow(i: number): DemoRow {
    return {
        id: i,
        name: `${NAMES[i % NAMES.length]}-${i}.${EXTS[i % EXTS.length]}`,
        size: (i * 7919) % 1_000_000,
        dir: `${DIRS[i % DIRS.length]}\\folder-${Math.floor(i / 100)}`,
    }
}

const COLUMNS: TTableColumnProps<DemoRow>[] = [
    { id: 'id', caption: '#', data: 'id', width: '6em', align: 'right' },
    { id: 'name', caption: 'Name', data: 'name', width: '35%' },
    {
        id: 'size',
        caption: 'Size',
        data: 'size',
        width: '9em',
        align: 'right',
        onFormat: (v) => Number(v).toLocaleString(),
    },
    { id: 'dir', caption: 'Directory', data: 'dir' },
]

const COUNTS = [0, 10, 1_000, 100_000, 1_000_000]
const PALETTES: TPalette[] = ['blue', 'green', 'cyan', 'dark', 'grey', 'mono']

export function DemoPageVirtualTable() {
    const [count, setCount] = useState(100_000)
    const [selected, setSelected] = useState(0)
    const [opened, setOpened] = useState('')
    const [palette, setPalette] = useState<TPalette>('blue')
    const [striped, setStriped] = useState(false)
    const [focusToken, setFocusToken] = useState(0)

    const getRow = useCallback((i: number) => makeRow(i), [])
    const selectedRow = useMemo(
        () => (count > 0 ? makeRow(Math.min(selected, count - 1)) : null),
        [count, selected]
    )

    return (
        <DemoAppLayout selected="virtualtable">
            <TRowLayout>
                <TWindow caption="Rows">
                    <THorizLayout>
                        {COUNTS.map((n) => (
                            <TButton
                                key={n}
                                onClick={() => {
                                    setCount(n)
                                    setSelected(0)
                                    setFocusToken((t) => t + 1)
                                }}
                            >
                                {n === 0 ? 'No data' : n.toLocaleString()}
                            </TButton>
                        ))}
                        <TButton onClick={() => setStriped((s) => !s)}>
                            {striped ? 'Plain' : 'Striped'}
                        </TButton>
                    </THorizLayout>
                </TWindow>
                <TWindow caption="Palette">
                    <THorizLayout>
                        {PALETTES.map((p) => (
                            <TButton key={p} onClick={() => setPalette(p)}>
                                {p === palette ? `[${p}]` : p}
                            </TButton>
                        ))}
                    </THorizLayout>
                </TWindow>
                <TWindow caption="State">
                    <TNameValue name="Rows">{count.toLocaleString()}</TNameValue>
                    <TNameValue name="Selected">
                        {selectedRow
                            ? `${selected}: ${selectedRow.name}`
                            : '-'}
                    </TNameValue>
                    <TNameValue name="Opened (Enter / dbl click)">
                        {opened || '-'}
                    </TNameValue>
                </TWindow>
                <TWindow
                    caption="TVirtualizedTable (arrows, PgUp/PgDn, Home/End, Enter)"
                    palette={palette}
                >
                    <TVirtualizedTable<DemoRow>
                        palette={palette}
                        style={{ height: '24em' }}
                        columns={COLUMNS}
                        count={count}
                        getRow={getRow}
                        selectedIndex={selected}
                        onSelect={setSelected}
                        onOpen={(i) => setOpened(makeRow(i).name)}
                        striped={striped}
                        focusToken={focusToken}
                        emptyText="No rows."
                    />
                </TWindow>
            </TRowLayout>
        </DemoAppLayout>
    )
}
