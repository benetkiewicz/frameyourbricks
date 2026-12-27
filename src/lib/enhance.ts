for (const lift of document.querySelectorAll<HTMLElement>('[data-lift]')) {
  const stops = [...lift.querySelectorAll<HTMLInputElement>('input')]
  const stop = (key: string) => stops.find(s => s.value === key)!

  // "parked" keeps the doors still until somebody presses a button.
  lift.classList.add('live', 'parked')
  lift.addEventListener('change', () => lift.classList.remove('parked'))
  if (!stops.some(s => s.checked)) stop(location.hash.match(/^#ride-(top|middle|ground)$/)?.[1] ?? 'whole').checked = true

  lift.querySelector('.photo')!.addEventListener('click', () => {
    stops[(stops.findIndex(s => s.checked) + 1) % stops.length].click()
  })

  for (const link of document.querySelectorAll<HTMLElement>('a[data-ride]')) {
    link.addEventListener('click', event => {
      event.preventDefault()
      const target = stop(link.dataset.ride!)
      lift.scrollIntoView({ block: 'nearest' })
      target.click()
      target.focus({ preventScroll: true })
    })
  }
}
