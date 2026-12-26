"""Validación local del HTML portátil y mapas de navegación para el PDF."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys
dest=Path(sys.argv[2])
dest.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.set_content(Path(sys.argv[1]).read_text())
 page.set_default_timeout(5000)
 data=page.evaluate('''()=>({views,changed:[...different],dimensions:views.map(v=>dimension(v[0])),maps:{}})''')
 page.add_style_tag(content='.zone.active,.zone:hover{outline:none;background:none}.zone.active span,.zone:hover span{background:#fff;color:#244239}')
 for v in 'ab':
  page.click('[data-v="'+v+'"]')
  for f in range(3):
   page.click('[data-f="%s"]'%f)
   page.wait_for_function('ver==="'+v+'" && floor==='+str(f))
   page.mouse.move(0,0)
   page.wait_for_timeout(120)
   key=v+str(f)
   plan=page.locator('#plan')
   plan.screenshot(path=dest/(key+'.png'))
   data['maps'][key]=page.evaluate('''()=>all('.zone').map(btn=>{
    const r=btn.getBoundingClientRect(),p=$('#plan').getBoundingClientRect()
    return [views.find(v=>v[1]===btn.getAttribute("aria-label"))[0],(r.x-p.x)/p.width,(r.y-p.y)/p.height,r.width/p.width,r.height/p.height]
   })''')
   if f<2:
    page.click('#metricOpen')
    page.select_option('#objects','1')
    page.locator('#measure').screenshot(path=dest/('metros'+key+'.png'))
    page.click('#measureClose')
   plan.locator('button').first.click()
   page.wait_for_selector('#show',state='visible')
   page.click('#back')
   page.wait_for_selector('#plan',state='visible')
  for id,*rest in data['views']:
   page.evaluate('id=>go(id)',id)
   page.wait_for_function("current[0]==='"+id+"'")
   page.evaluate("$('#photo').decode()")
   assert page.evaluate("$('#photo').naturalWidth")>=1024, id
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),id
   if id in data['changed']:
    page.click('#compare')
    page.evaluate("$('#second').decode()")
    page.locator('#swipe').focus()
    page.keyboard.press('ArrowRight')
    assert page.evaluate("$('#divider').style.left")== '51%'
    page.click('#compare')
   page.click('#cameraBtn')
   page.evaluate("document.querySelector('#cameraPlan img').decode()")
   if id=='living':page.locator('#where').screenshot(path=dest/('cam'+v+'.png'))
   page.click('#whereClose')
   page.click('#zoom')
   assert page.evaluate("$('#large').open")
   page.click('#close')
   page.click('#back')
   page.wait_for_selector('#plan',state='visible')
 print('60 vistas móviles, 16 comparaciones')
 page.set_viewport_size({'width':1330,'height':920})
 page.click('[data-f="0"]')
 page.click('[aria-label="Living"]')
 page.click('#compare')
 page.screenshot(path=dest/'desktop.png')
 assert not errors,errors
 (dest/'data.json').write_text(json.dumps(data,ensure_ascii=False))
 b.close()
