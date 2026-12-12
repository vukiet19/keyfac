export function navigation(page) {
  const open = async (group) => {
    await page.locator('.trigger').filter({ hasText: group }).click()
    await page.locator('a.browse').click()
    await page.locator('.catalog-head h2').filter({ hasText: group }).waitFor()
  }
  const close = async () => {
    await page.locator('.back-link').click()
    await page.locator('#dock').waitFor()
  }
  const apply = async (name) => page.getByRole('button', { name: 'Apply ' + name, exact: true }).click()
  const pick = async (group, name) => {
    await open(group)
    if (group === 'Case' && ['Aluminum', 'Acrylic', 'Polymer', 'Walnut'].includes(name)) {
      await apply('Custom case')
      await page.getByLabel('Case material', { exact: true }).selectOption({ label: name })
    } else await apply(name)
    await close()
  }
  return { open, close, apply, pick }
}
