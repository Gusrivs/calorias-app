import { useEffect, useRef, useState } from 'react'

/** Camera barcode reader (ZXing, because iOS Safari has no BarcodeDetector). */
export default function Scanner({ onCode }: { onCode: (code: string) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let stop: (() => void) | undefined
    let done = false
    ;(async () => {
      const [{ BrowserMultiFormatReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([
        import('@zxing/browser'),
        import('@zxing/library'),
      ])
      const hints = new Map([
        [DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E]],
      ])
      const controls = await new BrowserMultiFormatReader(hints).decodeFromConstraints(
        { video: { facingMode: 'environment' } },
        video.current!,
        (result) => {
          if (!result || done) return
          done = true
          stop?.()
          onCode(result.getText())
        },
      )
      stop = () => controls.stop()
      if (done) stop()
    })().catch(() => setError('No pude abrir la cámara. Revisa el permiso o escribe el código abajo.'))
    return () => {
      done = true
      stop?.()
    }
  }, [onCode])

  return (
    <>
      {error ? <p className="notice">{error}</p> : <video ref={video} className="scanner" muted playsInline />}
    </>
  )
}
