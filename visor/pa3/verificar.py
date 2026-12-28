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
    for key,total in [('b','139,47'), ('a','139,96')]:
        page.click('[data-id='+key+']')
        page.wait_for_function("document.querySelector('#drawing').naturalWidth>0")
        assert total in page.inner_text('#metric')
        page.click('#model')
        assert page.is_visible('canvas')
        for i in range(9):
            page.select_option('#view',str(i))
            assert page.evaluate('view')==i
            assert page.evaluate('document.body.scrollWidth<=innerWidth')
        page.click('#doors')
        page.click('#light')
        assert page.evaluate('opened && lights')==(key=='b')
        page.click('#reset')
        page.click('#plan')
        assert page.is_visible('#drawing')
    assert not errors,errors
    browser.close()
