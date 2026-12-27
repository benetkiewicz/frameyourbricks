for (const lift of document.querySelectorAll<HTMLElement>('[data-lift]')) {
  lift.classList.add('live')
  const stops = [...lift.querySelectorAll<HTMLInputElement>('input')]
  const goTo = (key: string) => stops.find(stop => stop.value === key)?.click()

  lift.querySelector('.photo')?.addEventListener('click', () => {
    const next = stops[(stops.findIndex(stop => stop.checked) + 1) % stops.length]
    goTo(next.value)
  })

  for (const link of document.querySelectorAll<HTMLElement>('a[data-ride]')) {
    link.addEventListener('click', () => goTo(link.dataset.ride!))
  }
}
