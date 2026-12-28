"""Prueba local sin servidor ni red. Requiere Playwright y Chromium."""
from playwright.sync_api import sync_playwright
from empaquetar import portable

with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path='/usr/bin/chromium',
                                    args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width':390,'height':844},offline=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content(portable())
    page.set_default_timeout(7000)
    for key,total in [('b','140,28'), ('a','140,77')]:
        page.click('[data-id='+key+']')
        page.wait_for_function("document.querySelector('#drawing').naturalWidth>0")
        assert total in page.inner_text('#metric')
        for tab in ('front','plan'):
            page.click('#'+tab)
            page.wait_for_function("document.querySelector('#drawing').naturalWidth>0")
            assert page.evaluate("document.querySelector('#drawing').src.startsWith('data:image/png')")
            assert ('sin balcón' in page.get_attribute('#drawing','alt')) == (key=='a')
        page.click('#model')
        assert page.is_visible('canvas')
        assert 'Supera los 140' in page.inner_text('#notice')
        assert page.evaluate("Math.abs(new THREE.Box3().setFromObject(scene.getObjectByName('mesada')).getSize(new THREE.Vector3()).x-1.40) < .001")
        assert page.evaluate("plantas[version].walls.some(([x,y,w,d])=>x===2.32 && y===9.8 && w===1.4 && d===.1)")
        for i in range(10 if key=='b' else 9):
            page.select_option('#view',str(i))
            assert page.evaluate('view')==i
            assert page.evaluate('document.body.scrollWidth<=innerWidth')
        if key=='b':
            assert page.evaluate("scene.getObjectByName('visera').geometry.parameters.width") == 3.74
            page.click('[data-id=a]')
            assert page.evaluate("view===2 && !scene.getObjectByName('baranda') && camera.position.x===5.16")
            page.click('[data-id=b]')
            assert page.evaluate("camera.position.x===4.48")
        else:
            assert page.evaluate("!scene.getObjectByName('visera') && !!scene.getObjectByName('biblioteca')")
            assert page.evaluate("plantas.a.walls.some(([x,y,w])=>x===4.84 && y===9.26 && w===3.32)")
            assert page.evaluate("document.querySelector('#view').options[9].disabled")
        page.click('#doors')
        assert page.evaluate("new Set(scene.children.filter(o=>o.name==='hoja corrediza').map(o=>o.position.x)).size") == (1 if key=='b' else 0)
        page.click('#light')
        assert page.evaluate('opened && lights')==(key=='b')
        page.click('#reset')
        page.click('#plan')
        assert page.is_visible('#drawing')
    page.set_default_timeout(30000)
    page = browser.new_page(viewport={"width":390,"height":844},offline=True)
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.set_default_timeout(30000)
    page.set_content(portable(True))
    assert page.is_visible('canvas')
    assert page.evaluate("document.body.scrollWidth<=innerWidth")
    for key in ('a','b'):
        page.click('[data-id='+key+']')
        page.select_option('#view',label='Escalera')
        route=page.evaluate("""()=>{
            const positions=[];
            for(const [a,n] of [[0,78],[Math.PI/2,51],[Math.PI,65]]){
                angle=a;
                for(let i=0;i<n;i++)caminar(.05,0);
                positions.push(camera.position.toArray());
            }
            return positions;
        }""")
        assert abs(route[-1][1]-4.75)<.01 and abs(route[-1][2]+7.14)<.01,route
        page.select_option('#view',label='Planta baja')
        assert page.evaluate('!superior.visible && !techos.visible')
        page.select_option('#view',label='Living')
        assert page.evaluate('superior.visible && roof.visible && techos.visible')
        page.locator('#time').fill('0')
        assert page.evaluate('sun.intensity===0')
        page.locator('#time').fill('14')
        assert page.evaluate('sun.intensity>0')
        page.click('#pb')
        assert page.get_attribute('#drawing','alt')=='Planta baja común'
        page.click('#model')
    assert not errors,errors
    browser.close()
