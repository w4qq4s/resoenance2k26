'use client'
import React, { useRef, useState } from 'react'

export function Magnetic({ children }: { children: React.ReactElement }) {
  const ref = useRef<HTMLElement>(null)
  const [position, setPosition] = useState({ x: 0, y: 0 })

  const handleMouse = (e: React.MouseEvent<HTMLElement>) => {
    if (!ref.current) return
    const { clientX, clientY } = e
    const { height, width, left, top } = ref.current.getBoundingClientRect()
    const middleX = clientX - (left + width / 2)
    const middleY = clientY - (top + height / 2)
    
    setPosition({ x: middleX * 0.2, y: middleY * 0.2 })
  }

  const reset = () => {
    setPosition({ x: 0, y: 0 })
  }

  return React.cloneElement(children, {
    ref,
    onMouseMove: (e: React.MouseEvent<HTMLElement>) => {
      handleMouse(e)
      if (children.props.onMouseMove) children.props.onMouseMove(e)
    },
    onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
      reset()
      if (children.props.onMouseLeave) children.props.onMouseLeave(e)
    },
    style: {
      ...children.props.style,
      transform: `translate(${position.x}px, ${position.y}px)`,
      transition: position.x === 0 && position.y === 0 ? 'transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)' : 'transform 0.1s ease-out',
    }
  })
}
