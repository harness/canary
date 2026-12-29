import { createRef } from 'react'

import { render, screen } from '@testing-library/react'

import Cell2x2Icon from '../svg/cell2x2.svg?react'
import LoadTestIcon from '../svg/load-test.svg?react'
import SearchIcon from '../svg/search.svg?react'
import { createIcon } from './createIcon'

const TestIcon = createIcon('TestIcon', <path d="M1 1h14v14H1z" />)

describe('createIcon', () => {
  it('renders a decorative 16px-viewBox icon with a 1em default size', () => {
    const { container } = render(<TestIcon data-testid="icon" />)
    const icon = container.querySelector('svg')

    expect(icon?.getAttribute('width')).toBe('1em')
    expect(icon?.getAttribute('height')).toBe('1em')
    expect(icon?.getAttribute('viewBox')).toBe('0 0 16 16')
    expect(icon?.getAttribute('fill')).toBe('none')
    expect(icon?.getAttribute('aria-hidden')).toBe('true')
    expect(icon?.getAttribute('role')).toBeNull()
    expect(icon?.querySelector('path')?.getAttribute('d')).toBe('M1 1h14v14H1z')
    expect(TestIcon.displayName).toBe('TestIcon')
  })

  it('renders an accessible title and applies custom sizing and SVG props', () => {
    render(<TestIcon title="Test icon" size={24} className="custom-icon" stroke="currentColor" />)

    const icon = screen.getByRole('img', { name: 'Test icon' })
    expect(icon.getAttribute('width')).toBe('24')
    expect(icon.getAttribute('height')).toBe('24')
    expect(icon.getAttribute('aria-hidden')).toBeNull()
    expect(icon.getAttribute('class')).toBe('custom-icon')
    expect(icon.getAttribute('stroke')).toBe('currentColor')
  })

  it('forwards refs and supports per-icon root options', () => {
    const ref = createRef<SVGSVGElement>()
    const CustomIcon = createIcon('CustomIcon', <circle cx="12" cy="12" r="10" />, {
      viewBox: '0 0 24 24',
      fill: 'currentColor'
    })

    const { container } = render(<CustomIcon ref={ref} />)
    expect(ref.current).toBe(container.querySelector('svg'))
    expect(ref.current?.getAttribute('viewBox')).toBe('0 0 24 24')
    expect(ref.current?.getAttribute('fill')).toBe('currentColor')
  })

  it('compiles an SVG source into an icon component', () => {
    const { container } = render(<SearchIcon />)
    expect(SearchIcon.displayName).toBe('SearchIcon')
    expect(container.querySelector('path')).not.toBeNull()
  })

  it('preserves source naming and nested SVG elements', () => {
    const { container } = render(<LoadTestIcon />)
    expect(Cell2x2Icon.displayName).toBe('Cell2x2Icon')
    expect(container.querySelector('clipPath')).not.toBeNull()
  })
})
