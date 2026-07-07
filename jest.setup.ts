import "@testing-library/jest-dom"

// Radix UI primitives (Select, Dialog) rely on browser APIs that jsdom
// doesn't implement. Stub them so components using those primitives can
// be rendered and interacted with in tests.
window.HTMLElement.prototype.scrollIntoView = jest.fn()
window.HTMLElement.prototype.hasPointerCapture = jest.fn()
window.HTMLElement.prototype.releasePointerCapture = jest.fn()

if (typeof window.ResizeObserver === "undefined") {
  window.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}
