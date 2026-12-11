import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { useCanvasContext } from './context/canvas-provider'
import { useContainerNodeContext } from './context/container-node-provider'
import { useGraphContext } from './context/graph-provider'
import { drawEdges } from './render/draw-edges'
import { renderNode } from './render/render-node'
import { CreateSVGPathType } from './render/render-svg-lines'
import { LayoutConfig } from './types/layout'
import { AnyContainerNodeType } from './types/nodes'
import { AnyNodeInternal } from './types/nodes-internal'
import { GetPortSvgFuncType } from './types/port-types'
import { getNegativeTopAdjustment } from './utils/graph-position-utils'
import { getFlexAlign } from './utils/layout-utils'
import { addPaths } from './utils/path-utils'

export interface PipelineGraphInternalProps {
  data: AnyContainerNodeType[]
  customCreateSVGPath?: CreateSVGPathType
  config?: {
    topGap?: number
    leftGap?: number
    align?: 'top' | 'center'
    mode?: 'Edit' | 'Execution'
  }
  edgesConfig?: {
    radius?: number
    parallelNodeOffset?: number
    serialNodeOffset?: number
  }
  layout?: LayoutConfig
  getPort?: GetPortSvgFuncType
  showSvg?: boolean
}

export function PipelineGraphInternal(props: PipelineGraphInternalProps) {
  const { initialized, nodes: nodesBank, rerenderConnections, setInitialized, isCollapsed, setShowSvg, pendingRevealRef } =
    useGraphContext()
  const { setCanvasTransform, canvasTransformRef, config: canvasConfig, setTargetEl } = useCanvasContext()
  const { serialContainerConfig } = useContainerNodeContext()

  const { data, config = {}, customCreateSVGPath, edgesConfig, layout = { type: 'center' }, getPort, showSvg } = props
  const { topGap = 80, leftGap, align: graphAlign = 'center' } = config

  const graphSizeRef = useRef<{ h: number; w: number } | undefined>()

  const svgGroupRef = useRef<SVGAElement | null>(null)

  const rootContainerRef = useRef<HTMLDivElement | null>(null)
  const nodesContainerRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)

  // set width and height after initialization
  // NOTE: this is required to keep "Start" node at the same vertical position when collapsing or deleting other nodes
  const [rootWH, setRootWH] = useState<{ w?: number; h?: number }>({})

  const [dataInternal, setDataInternal] = useState<AnyNodeInternal[]>(addPaths(data, nodesBank, 'pipeline', true))
  const dataInternalRef = useRef(addPaths(data, nodesBank, 'pipeline', true))

  useEffect(() => {
    const newData = addPaths(data, nodesBank, 'pipeline', true)

    setDataInternal(newData)
    dataInternalRef.current = newData
  }, [data])

  useLayoutEffect(() => {
    if (
      dataInternal &&
      rootContainerRef.current &&
      nodesContainerRef.current &&
      svgRef.current &&
      svgGroupRef.current
    ) {
      const rootContainerEl = rootContainerRef.current
      const nodesContainerEl = nodesContainerRef.current
      const svgEl = svgRef.current

      // NOTE: required to get ports coordinates from DOM
      rootContainerEl.style.transform = 'scale(1)'

      // draw lines
      drawEdges({
        rootEl: rootContainerEl,
        svgGroupEl: svgGroupRef.current,
        data: dataInternal,
        edgesConfig,
        getPort,
        customCreateSVGPath,
        isCollapsed
      })

      // reset transform
      rootContainerEl.style.transform = ''

      // get nodes container size (to apply size to child containers)
      const { width: graphWidth, height: graphHeight } = nodesContainerEl.getBoundingClientRect()

      if (graphHeight > 0) {
        setInitialized()

        if (!initialized) {
          setRootWH({ w: graphWidth, h: graphHeight })

          svgEl.setAttribute('width', graphWidth.toString())
          svgEl.setAttribute('height', graphHeight.toString())

          rootContainerEl.style.width = graphWidth + 'px'
          rootContainerEl.style.height = graphHeight + 'px'

          graphSizeRef.current = {
            w: graphWidth,
            h: graphHeight
          }

          // set initial position
          const parentEl = rootContainerEl.parentElement
          const { height: parentHeight } = parentEl?.getBoundingClientRect() ?? new DOMRect()

          let translateY = 0
          if (layout.type === 'harness') {
            if (graphAlign === 'top') {
              const negativeMargin = getNegativeTopAdjustment(nodesContainerRef.current)
              translateY = topGap - negativeMargin
            } else {
              translateY = parentHeight / 2 - (layout.leafPortPosition ?? 0)
            }
          } else if (layout.type === 'center') {
            translateY = parentHeight / 2 - graphHeight / 2
          }

          setCanvasTransform({
            scale: 1,
            translateX: leftGap ?? canvasConfig.paddingForFit ?? 80,
            translateY,
            rootContainer: rootContainerRef?.current,
            isInitial: true
          })
        } else {
          if (graphSizeRef.current) {
            const { width: graphWidthPx, height: graphHeightPx } = getComputedStyle(nodesContainerRef.current)

            svgEl.setAttribute('width', graphWidthPx)
            svgEl.setAttribute('height', graphHeightPx)

            rootContainerEl.style.width = graphWidthPx
            rootContainerEl.style.height = graphHeightPx

            const graphWidth = parseInt(graphWidthPx)
            const graphHeight = parseInt(graphHeightPx)

            // kep "start node" in place (horizontally) - e.g when delete/add nodes
            if (graphHeight !== graphSizeRef.current.h) {
              let diffH = 0
              if (layout.type === 'center') {
                diffH = (graphSizeRef.current.h - graphHeight) / 2
              }

              setCanvasTransform({
                scale: canvasTransformRef.current.scale,
                translateX: canvasTransformRef.current.translateX,
                translateY: canvasTransformRef.current.translateY + diffH * canvasTransformRef.current.scale
              })

              graphSizeRef.current = { h: graphHeight, w: graphWidth }
            }
          }
        }
      }
    }
  }, [dataInternal, rerenderConnections, initialized, graphSizeRef])

  // Redraw the edges from the current DOM port positions, independent of any animation. Mirrors the
  // draw step of the layout effect (scale to 1 so getBoundingClientRect is unscaled, draw, restore).
  const redrawEdges = useCallback(() => {
    const rootContainerEl = rootContainerRef.current
    const svgGroupEl = svgGroupRef.current
    if (!rootContainerEl || !svgGroupEl) return

    rootContainerEl.style.transform = 'scale(1)'
    drawEdges({
      rootEl: rootContainerEl,
      svgGroupEl,
      data: dataInternalRef.current,
      edgesConfig,
      getPort,
      customCreateSVGPath,
      isCollapsed
    })
    rootContainerEl.style.transform = ''
  }, [edgesConfig, getPort, customCreateSVGPath, isCollapsed])

  // Safety net for edge rendering. Edge visibility (`showSvg`) and the post-animation redraw are
  // otherwise driven solely by framer-motion's `onAnimationComplete`, which does not reliably fire for
  // no-op, interrupted, or mid-flight-unmounted animations (e.g. a container remounted by an index
  // shift). When it is skipped the SVG stays hidden (no lines) or keeps stale port coordinates (lines
  // at the wrong position). A ResizeObserver on the nodes container redraws and re-reveals once the
  // layout settles, regardless of whether the animation callback fired — the debounce resets on every
  // frame of a running animation, so the redraw runs only after sizes stop changing.
  useEffect(() => {
    const el = nodesContainerRef.current
    if (!el) return

    // Reveal the edges from the settled DOM, unless a user-initiated expand is still pending its
    // animation — that would paint edges during the async gap (expanded node whose children haven't
    // loaded yet), showing lines before the nodes animate in. `pendingRevealRef` is a shared counter;
    // > 0 means at least one container is still waiting for its expand to animate in.
    const settleReveal = () => {
      redrawEdges()
      if (pendingRevealRef.current > 0) return
      setShowSvg(true)
    }

    // No ResizeObserver (jsdom / older environments). We can't detect when the layout settles, and the
    // first-load layout effect never reveals on its own, so the SVG would stay hidden forever. Reveal
    // once on a short fallback timer instead, mirroring the settle path (redraw, then reveal unless an
    // expand is pending). Every browser the product targets has ResizeObserver, so this is a safety net.
    if (typeof ResizeObserver === 'undefined') {
      const fallback = setTimeout(settleReveal, 150)
      return () => clearTimeout(fallback)
    }

    let settleTimer: ReturnType<typeof setTimeout> | undefined
    const observer = new ResizeObserver(() => {
      // The debounce resets on every frame of a running animation, so the redraw + reveal runs only
      // after sizes stop changing.
      clearTimeout(settleTimer)
      settleTimer = setTimeout(settleReveal, 150)
    })
    observer.observe(el)

    return () => {
      clearTimeout(settleTimer)
      observer.disconnect()
    }
  }, [redrawEdges, setShowSvg])

  useEffect(() => {
    if (rootContainerRef.current) setTargetEl(rootContainerRef.current)
  }, [rootContainerRef])

  return (
    <div
      className={'PipelineGraph-RootContainer'}
      style={{
        position: 'absolute',
        height: rootWH.h ? rootWH.h + 'px' : '1x', // IMPORTANT: do not remove this
        width: rootWH.w ? rootWH.w + 'px' : 'auto', // IMPORTANT: do not remove this
        transformOrigin: 'top left',
        willChange: 'transform'
      }}
      ref={rootContainerRef}
    >
      <div className="PipelineGraph-SvgContainer">
        <svg
          ref={svgRef}
          width="1"
          height="1"
          className="PipelineGraph-Svg"
          // Opacity is driven inline, NOT via Tailwind `opacity-0`/`opacity-100` utilities: those are
          // not shipped in the library's own CSS and are not reliably generated by the consuming app's
          // Tailwind (it doesn't scan this package's built output), so the classes had no backing rule
          // and the SVG stayed visible regardless of showSvg. Fade in on reveal; hide instantly so
          // edges never linger before the nodes have settled.
          style={{
            opacity: showSvg ? 1 : 0,
            transition: showSvg ? 'opacity 150ms' : undefined
          }}
        >
          <g ref={svgGroupRef} className="PipelineGraph-SvgGroup"></g>
        </svg>
      </div>
      <div
        className="PipelineGraph-NodesContainer"
        ref={nodesContainerRef}
        style={{
          display: 'flex',
          alignItems: getFlexAlign(layout.type),
          columnGap: `${serialContainerConfig.nodeGap}px`,
          zIndex: 2
        }}
      >
        {dataInternalRef.current?.map((node, index) =>
          renderNode({
            node,
            level: 0,
            parentNodeType: 'serial',
            relativeIndex: index,
            isFirst: index === 0,
            isLast: index === dataInternalRef.current?.length - 1,
            mode: config?.mode
          })
        )}
      </div>
    </div>
  )
}

export default PipelineGraphInternal
