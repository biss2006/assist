export type AssistTool =
  | 'read' | 'hover' | 'bigtext' | 'zoom' | 'font' | 'contrast' | 'mask'
  | 'pointer' | 'spacing' | 'cursor' | 'motion' | 'links' | 'left'

export interface AssistOptions {
  /** Unique host ID and storage prefix. Defaults to wza-assist. */
  namespace?: string
  /** CSS selector for the article. Omit to detect automatically. */
  content?: string
  /** Pass the style nonce explicitly when using modules under CSP. */
  nonce?: string
  disabled?: readonly AssistTool[]
  shortcuts?: boolean
  floating?: boolean
  /** 'auto' or a language tag such as 'en-GB' or 'zh-CN'. */
  locale?: string
}

export interface AssistEvents {
  openState: boolean
  zoomState: number
  bigTextState: boolean
}

export default class Assist {
  /** Construct on the client only. */
  constructor(options?: AssistOptions)
  readonly locale: 'en' | 'zh-CN'
  readonly state: {
    readonly show: boolean
    readonly zoom: number
    readonly bigtext: boolean
  }
  readonly message: {
    subscribe<K extends keyof AssistEvents>(key: K, listener: (value: AssistEvents[K]) => void): () => void
    unsubscribe<K extends keyof AssistEvents>(key: K, listener?: (value: AssistEvents[K]) => void): boolean | undefined
  }
  setLocale(locale?: string): void
  show(opener?: Element | null): void
  showTag(): void
  stop(): void
  reset(): void
  close(): void
  destroy(): void
}
