import { useForm } from '../../turbo-react'

export function useTestBtnDlg() {
    return useForm({
        form: (state) => {
            return {
                title: 'My dlg2',
                height: '300px',
                buttonsLeft: [
                    {
                        label: 'OK',
                        default: true,
                        disabled: !state.data.isValid(),
                        action: async () => {
                            alert('btn1')
                            return { type: 'submit' }
                        },
                    },
                    {
                        label: 'Btn2',
                        action: async () => {
                            alert('btn2')
                            return { type: 'command', id: 'cmd1' }
                        },
                    },
                    {
                        label: 'Btn3',
                        action: async () => {
                            alert('btn3')
                            return { type: 'command', id: 'cmd2' }
                        },
                    },
                ],
            }
        },
        controls: (state) => {
            return [
                {
                    id: 'edit1',
                    class: undefined,
                    type: 'textBox',
                    prop: { label: 'Some text', autoFocus: false },
                },
                {
                    id: 'edit2',
                    class: undefined,
                    type: 'textBox',
                    prop: { label: 'Some text', autoFocus: false },
                },
                {
                    id: 'edit3',
                    class: undefined,
                    type: 'textBox',
                    prop: { label: 'Some text', autoFocus: true },
                },
            ]
        },
    })
}
