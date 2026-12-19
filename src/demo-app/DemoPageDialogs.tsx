import { useState } from 'react'
import {
    TButton,
    THeading,
    TNameValue,
    TRowLayout,
    TWindow,
} from '../turbo-react'
import { DemoAppLayout } from './DemoAppLayout'
import { useTestDlg } from './components/TestDlg'
import { useTestBtnDlg } from './components/TestBtnDlg'

export function DemoPageDialogs() {
    const dlg = useTestDlg()
    const dlg2 = useTestBtnDlg()

    const [result, setResult] = useState<string>('--')
    return (
        <DemoAppLayout selected="dialogs">
            <TRowLayout gap="1em">
                <TWindow>
                    <THeading>Standard dialog</THeading>
                    <TNameValue
                        items={[{ name: 'Dialog data', value: result }]}
                    ></TNameValue>
                    <TButton onClick={() => handleShowDlg()}>
                        Show a dialog
                    </TButton>
                </TWindow>
                <TWindow>
                    <TButton onClick={() => handleTestBtnDlg()}>
                        Show a test btn dialog
                    </TButton>
                </TWindow>
            </TRowLayout>
        </DemoAppLayout>
    )

    async function handleTestBtnDlg() {
        const result = await dlg2.show(null, 2)
    }

    async function handleShowDlg() {
        const result = await dlg.show(
            {
                firstname: 'My first name',
                chk1: 'true',
            },
            { id: 34 }
        )
        setResult(
            JSON.stringify({
                ctx: result?.ctx,
                data: result?.submitData,
                raw: result?.rawData.getRef(),
            })
        )
    }
}
