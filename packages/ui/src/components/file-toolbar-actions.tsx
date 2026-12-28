import { FC } from 'react'

import { ButtonProps } from './button'
import { ButtonGroup, ButtonGroupButtonProps } from './button-group'
import { useCopyButton } from './copy-button/use-copy-button'
import { IconV2 } from './icon-v2/icon-v2'

export interface FileToolbarActionsProps {
  onDownloadClick: () => void
  onEditClick: () => void
  copyContent: string
  showEdit?: boolean
  additionalButtonsProps?: ButtonGroupButtonProps[]
  size?: ButtonProps['size']
}

export const FileToolbarActions: FC<FileToolbarActionsProps> = ({
  onDownloadClick,
  onEditClick,
  copyContent,
  showEdit = false,
  additionalButtonsProps = [],
  size = 'sm'
}) => {
  const { copyButtonProps, CopyIcon } = useCopyButton({ copyData: copyContent })
  return (
    <ButtonGroup
      size={size}
      iconOnly
      buttonsProps={[
        {
          ...(copyButtonProps as ButtonGroupButtonProps),
          children: CopyIcon
        },
        ...(showEdit
          ? [
              {
                children: <IconV2 name="edit-pencil" />,
                'aria-label': 'Edit',
                onClick: onEditClick,
                tooltipProps: {
                  content: 'Edit'
                }
              }
            ]
          : []),
        {
          children: <IconV2 name="download" />,
          'aria-label': 'Download',
          onClick: onDownloadClick,
          tooltipProps: {
            content: 'Download'
          }
        },
        ...additionalButtonsProps
      ]}
    />
  )
}
