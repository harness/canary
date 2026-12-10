import { lazyWithLoader } from '../lazy-with-loader'

export const ChatPreviewWrapper = lazyWithLoader(
  () => import('./chat-preview-wrapper').then(module => ({ default: module.ChatPreviewWrapper })),
  'ChatPreviewWrapper'
)
