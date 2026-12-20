import { expect, test } from '@playwright/test'
import sharp from 'sharp'
import pageContent from '../../src/content/pages.json' with { type: 'json' }

const luminance = (rgb: number[]) => rgb.map(channel => {
 const value = channel / 255
 return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4
}).reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0)

test('editorial actions remain touchable and the compact utility bar fits narrow screens', async ({ page }) => {
 test.setTimeout(90_000)
 await page.emulateMedia({ reducedMotion: 'reduce' })
 for (const width of [320, 390, 768, 1280]) {
  await page.setViewportSize({ width, height: 844 })
  await page.goto('/produits')
  await expect(page.locator('[data-shared-project]')).toBeEnabled()
  const bar = page.locator('.db-commerce-bar')
  await expect(bar.getByRole('link', { name: 'Boutique particuliers ↗', exact: true })).toHaveAttribute('href', '/boutique')
  await expect(bar.getByRole('link', { name: 'Espace professionnel ↗', exact: true })).toHaveAttribute('href', '/demander-un-devis')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  if (width <= 800) expect((await bar.boundingBox())!.height).toBeLessThanOrEqual(54)
  const sizes = await bar.locator('a,button').evaluateAll(elements => elements.map(el => ({ width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height })))
  for (const size of sizes) { expect(size.width).toBeGreaterThanOrEqual(44); expect(size.height).toBeGreaterThanOrEqual(44) }
  await page.screenshot({ path: `test-results/utility-header-${width}.png` })
 }
 await page.setViewportSize({ width: 390, height: 844 })
 for (const route of Object.keys(pageContent)) {
  await page.goto(route)
  await expect(page.locator('[data-shared-project]')).toBeEnabled()
  const small = await page.locator('[data-template] button').evaluateAll(elements => elements.filter(el => el.checkVisibility()).filter(el => el.getBoundingClientRect().height < 44 || el.getBoundingClientRect().width < 44).map(el => el.textContent?.trim()))
  expect(small, route).toEqual([])
  const accentFailures=await page.locator('[data-template] *').evaluateAll(elements=>{
   const rgb=(value:string)=>(value.match(/[\d.]+/g)||[]).slice(0,3).map(Number)
   const lum=(color:number[])=>color.map(channel=>{const value=channel/255;return value<=.04045?value/12.92:((value+.055)/1.055)**2.4}).reduce((sum,value,index)=>sum+value*[.2126,.7152,.0722][index],0)
   return elements.filter(el=>el.checkVisibility()&&[...el.childNodes].some(node=>node.nodeType===Node.TEXT_NODE&&node.textContent?.trim())).flatMap(el=>{
    const style=getComputedStyle(el)
    if(!['rgb(168, 93, 64)','rgb(143, 76, 53)'].includes(style.color)||parseFloat(style.fontSize)>=24)return []
    let ancestor:Element|null=el,background=''
    while(ancestor){background=getComputedStyle(ancestor).backgroundColor;if(background!=='transparent'&&!background.endsWith(', 0)'))break;ancestor=ancestor.parentElement}
    const fg=lum(rgb(style.color)),bg=lum(rgb(background)),contrast=(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)
    return Number.isFinite(contrast)&&contrast>=4.5?[]:[`${el.textContent?.trim()}: ${contrast}`]
   })
  })
  expect(accentFailures,route+' small accent text').toEqual([])
 }
 await page.goto('/produits')
 await page.locator('#search').fill('zzzz-nonexistent-reference')
 await expect(page.locator('article.item:visible')).toHaveCount(0)
 await page.locator('#reset').click()
 await expect(page.locator('article.item:visible')).toHaveCount(6)
 await page.locator('[data-detail]').first().click()
 await expect(page.locator('#detail-dialog')).toBeVisible()
 await page.locator('#detail-add').click()
 await expect(page.locator('#detail-add')).toHaveAttribute('aria-pressed', 'true')
 await page.keyboard.press('Escape')
 await expect(page.locator('[data-detail]').first()).toBeFocused()
})

test('sector hero text contrasts with the actual rendered photographs', async ({ page }, testInfo) => {
 test.setTimeout(120_000)
 await page.emulateMedia({ reducedMotion: 'reduce' })
 const measurements: {route:string;width:number;selector:string;contrast:number}[]=[]
 for (const width of [390, 768, 1024, 1280]) {
  await page.setViewportSize({ width, height: 1000 })
  for (const sector of ['hotels-riads','restaurants','spas','evenements','entreprises','revendeurs']) {
   const route='/professionnels/'+sector
   await page.goto(route)
   await expect(page.locator('[data-shared-project]')).toBeEnabled()
   await page.locator('.hero-bg img').evaluate((image: HTMLImageElement) => image.decode())
   for (const selector of ['.hospitality-top .meta:first-child','.hospitality-top .meta:last-child','.hospitality-copy h1','.hospitality-copy p','.hospitality-bottom>:last-child']) {
    const text=page.locator(selector)
    if (!await text.isVisible()) continue
    const style=await text.evaluate(element => {const css=getComputedStyle(element);return {color:css.color,insets:[css.paddingLeft,css.paddingTop,css.paddingRight,css.paddingBottom].map(value=>Math.max(1,Math.ceil(parseFloat(value))))}})
    const fg=luminance(style.color.match(/[\d.]+/g)!.slice(0,3).map(Number))
    // Preserve layout and photograph while sampling the background behind the text.
    await text.evaluate(element => (element as HTMLElement).style.setProperty('color','transparent','important'))
    const {data,info}=await sharp(await text.screenshot()).removeAlpha().raw().toBuffer({resolveWithObject:true})
    await text.evaluate(element => (element as HTMLElement).style.removeProperty('color'))
    let contrast=Infinity
    // Fractional element edges include blended pixels outside its background;
    // sample the content box where the text actually appears.
    for(let y=style.insets[1];y<info.height-style.insets[3];y++)for(let x=style.insets[0];x<info.width-style.insets[2];x++){
     const index=(y*info.width+x)*info.channels
     const bg=luminance([...data.subarray(index,index+3)])
     contrast=Math.min(contrast,(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05))
    }
    expect(Number.isFinite(contrast)).toBe(true)
    measurements.push({route,width,selector,contrast:Number(contrast.toFixed(2))})
    expect(contrast,`${route} ${width}px ${selector}`).toBeGreaterThanOrEqual(selector.endsWith('h1')?3:4.5)
   }
   if (sector==='spas'||sector==='revendeurs') {
    await page.evaluate(()=>window.scrollTo(0,0))
    await page.screenshot({path:`test-results/hero-${sector}-${width}.png`})
   }
  }
 }
 await testInfo.attach('hero-contrast',{body:JSON.stringify(measurements,null,2),contentType:'application/json'})
 console.log('HERO_CONTRAST_MINIMA',{ordinary:Math.min(...measurements.filter(item=>!item.selector.endsWith('h1')).map(item=>item.contrast)),headings:Math.min(...measurements.filter(item=>item.selector.endsWith('h1')).map(item=>item.contrast))})
})
