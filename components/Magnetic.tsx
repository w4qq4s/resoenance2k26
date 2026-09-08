'use client'
import React, { useRef } from 'react'

export function Magnetic({ children }: { children: React.ReactElement<any> }) {
  const ref = useRef<HTMLElement>(null)

  const handleMouse = (e: React.MouseEvent<HTMLElement>) => {
    if (!ref.current) return
    const { clientX, clientY } = e
    const { height, width, left, top } = ref.current.getBoundingClientRect()
    const middleX = clientX - (left + width / 2)
    const middleY = clientY - (top + height / 2)
    ref.current.style.transform = `translate(${middleX * 0.2}px, ${middleY * 0.2}px)`
    ref.current.style.transition = 'transform 0.1s ease-out'
  }

  const reset = () => {
    if (!ref.current) return
    ref.current.style.transform = `translate(0px, 0px)`
    ref.current.style.transition = 'transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)'
  }

  return React.cloneElement(children as React.ReactElement<any>, {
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
      ...(children.props.style || {}),
      transition: 'transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)',
    }
  })
}
