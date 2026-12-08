import {
  ComponentProps,
  createContext,
  forwardRef,
  HTMLAttributes,
  KeyboardEvent,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState
} from 'react'

import { cn } from '@/utils/cn'
import useEmblaCarousel, { type UseEmblaCarouselType } from 'embla-carousel-react'

import { Button } from './button'
import { IconV2 } from './icon-v2/icon-v2'

type CarouselApi = UseEmblaCarouselType[1]
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>
type CarouselOptions = UseCarouselParameters[0]
type CarouselPlugin = UseCarouselParameters[1]

type CarouselRootProps = {
  /** Embla carousel options, such as loop or align. The axis is set by orientation, so leave axis out. */
  opts?: CarouselOptions
  /** Embla carousel plugins, such as autoplay. */
  plugins?: CarouselPlugin
  /** Direction the slides scroll in. Defaults to horizontal. */
  orientation?: 'horizontal' | 'vertical'
  /** Receives the Embla API once it is ready, so you can read or control the current slide. */
  setApi?: (api: CarouselApi) => void
  /** Index of the slide to show first. Defaults to the first slide. */
  initialSlide?: number
}

type CarouselContextProps = {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0]
  api: ReturnType<typeof useEmblaCarousel>[1]
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: boolean
  canScrollNext: boolean
} & CarouselRootProps

const CarouselContext = createContext<CarouselContextProps | null>(null)

function useCarousel() {
  const context = useContext(CarouselContext)

  if (!context) {
    throw new Error('useCarousel must be used within a <Carousel.Root />')
  }

  return context
}

/**
 * A set of slides the user moves through one at a time, with optional previous and next buttons.
 * @whenToUse A few large pieces of content, such as images or feature cards, that share one space.
 * @whenToNotUse Content people need to compare or scan at once, show it in a list or grid. Choosing between options, use CardSelect.
 */
const CarouselRoot = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement> &
    CarouselRootProps & {
      /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
      className?: string
      /** A Carousel.Content, and optionally Carousel.Previous and Carousel.Next. */
      children?: ReactNode
    }
>(({ orientation = 'horizontal', opts, setApi, plugins, className, children, initialSlide, ...props }, ref) => {
  const [carouselRef, api] = useEmblaCarousel(
    {
      ...opts,
      axis: orientation === 'horizontal' ? 'x' : 'y'
    },
    plugins
  )
  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(false)

  const onSelect = useCallback((api: CarouselApi) => {
    if (!api) {
      return
    }

    setCanScrollPrev(api.canScrollPrev())
    setCanScrollNext(api.canScrollNext())
  }, [])

  const scrollPrev = useCallback(() => {
    api?.scrollPrev()
  }, [api])

  const scrollNext = useCallback(() => {
    api?.scrollNext()
  }, [api])

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        scrollPrev()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        scrollNext()
      }
    },
    [scrollPrev, scrollNext]
  )

  useEffect(() => {
    if (!api || !setApi) {
      return
    }

    setApi(api)
  }, [api, setApi])

  useEffect(() => {
    if (!api) {
      return
    }

    onSelect(api)
    api.on('reInit', onSelect)
    api.on('select', onSelect)

    return () => {
      api?.off('select', onSelect)
    }
  }, [api, onSelect])

  const scrollToSlide = useCallback(() => {
    if (api && !!initialSlide) {
      api.scrollTo(initialSlide)
    }
  }, [api, initialSlide])

  useEffect(() => {
    if (!api) {
      return
    }

    scrollToSlide()
    api.on('reInit', scrollToSlide)
    api.on('init', scrollToSlide)

    return () => {
      api?.off('init', scrollToSlide)
    }
  }, [scrollToSlide, api])

  return (
    <CarouselContext.Provider
      value={{
        carouselRef,
        api: api,
        opts,
        orientation: orientation || (opts?.axis === 'y' ? 'vertical' : 'horizontal'),
        scrollPrev,
        scrollNext,
        canScrollPrev,
        canScrollNext
      }}
    >
      <div
        ref={ref}
        onKeyDownCapture={handleKeyDown}
        className={cn('relative', className)}
        role="region"
        aria-roledescription="carousel"
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  )
})
CarouselRoot.displayName = 'CarouselRoot'

interface CarouselContentProps extends HTMLAttributes<HTMLDivElement> {
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  carouselBlockClassName?: string
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
  /** The Carousel.Item slides. */
  children?: ReactNode
}

/**
 * The scrolling track that holds the slides.
 * @whenToUse Once inside Carousel.Root, wrapping every Carousel.Item.
 */
const CarouselContent = forwardRef<HTMLDivElement, CarouselContentProps>(
  ({ className, carouselBlockClassName, ...props }, ref) => {
    const { carouselRef, orientation } = useCarousel()

    return (
      <div ref={carouselRef} className={cn('overflow-hidden', carouselBlockClassName)}>
        <div
          ref={ref}
          className={cn('flex', orientation === 'horizontal' ? '-ml-cn-md' : '-mt-cn-md flex-col', className)}
          {...props}
        />
      </div>
    )
  }
)
CarouselContent.displayName = 'CarouselContent'

interface CarouselItemProps extends HTMLAttributes<HTMLDivElement> {
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
  /** The slide's content. */
  children?: ReactNode
}

/**
 * One slide. Each takes the full width of the carousel.
 * @whenToUse Each slide, inside Carousel.Content.
 */
const CarouselItem = forwardRef<HTMLDivElement, CarouselItemProps>(({ className, ...props }, ref) => {
  const { orientation } = useCarousel()

  return (
    <div
      ref={ref}
      role="group"
      aria-roledescription="slide"
      className={cn(
        'min-w-0 shrink-0 grow-0 basis-full',
        orientation === 'horizontal' ? 'pl-cn-md' : 'pt-cn-md',
        className
      )}
      {...props}
    />
  )
})
CarouselItem.displayName = 'CarouselItem'

type CarouselButtonProp = Omit<ComponentProps<typeof Button>, 'iconOnly' | 'tooltipProps' | 'ignoreIconOnlyTooltip'> & {
  /** Do not use. The arrow icon and its screen reader label are built in, and passing children replaces them. */
  children?: ReactNode
}

/**
 * A button that goes to the previous slide. Disabled on the first slide. Sits outside the carousel's edge, so leave room for it.
 * @whenToUse Slides the user should move through by clicking.
 */
const CarouselPrevious = forwardRef<HTMLButtonElement, CarouselButtonProp>(
  ({ className, variant = 'outline', theme = 'default', size = 'sm', ...props }, ref) => {
    const { orientation, scrollPrev, canScrollPrev } = useCarousel()

    return (
      <Button
        ref={ref}
        variant={variant}
        theme={theme}
        size={size}
        iconOnly
        className={cn(
          'absolute h-8 w-8 rounded-cn-full',
          orientation === 'horizontal'
            ? '-left-[48px] top-1/2 -translate-y-1/2' // TODO: replace -[48px] with a proper value from the design system once available
            : '-top-[48px] left-1/2 -translate-x-1/2 rotate-90',
          className
        )}
        disabled={!canScrollPrev}
        onClick={scrollPrev}
        tooltipProps={{
          content: 'Previous'
        }}
        {...props}
      >
        <IconV2 name="arrow-long-left" />
        <span className="sr-only">Previous slide</span>
      </Button>
    )
  }
)
CarouselPrevious.displayName = 'CarouselPrevious'

/**
 * A button that goes to the next slide. Disabled on the last slide. Sits outside the carousel's edge, so leave room for it.
 * @whenToUse Slides the user should move through by clicking.
 */
const CarouselNext = forwardRef<HTMLButtonElement, CarouselButtonProp>(
  ({ className, variant = 'outline', theme = 'default', size = 'sm', ...props }, ref) => {
    const { orientation, scrollNext, canScrollNext } = useCarousel()

    return (
      <Button
        ref={ref}
        variant={variant}
        theme={theme}
        size={size}
        iconOnly
        className={cn(
          'absolute h-8 w-8 rounded-cn-full',
          orientation === 'horizontal'
            ? '-right-[48px] top-1/2 -translate-y-1/2' // TODO: replace -[48px] with a proper value from the design system once available
            : '-bottom-[48px] left-1/2 -translate-x-1/2 rotate-90',
          className
        )}
        disabled={!canScrollNext}
        onClick={scrollNext}
        tooltipProps={{
          content: 'Next'
        }}
        {...props}
      >
        <IconV2 name="arrow-long-right" />
        <span className="sr-only">Next slide</span>
      </Button>
    )
  }
)
CarouselNext.displayName = 'CarouselNext'

const Carousel = {
  Root: CarouselRoot,
  Content: CarouselContent,
  Item: CarouselItem,
  Previous: CarouselPrevious,
  Next: CarouselNext
}

export { type CarouselApi, Carousel }
