"""Exercise the actual standalone file in Chromium on desktop and phone-sized screens."""
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

PAGE = Path(__file__).resolve().parent / "play" / "The_Inside_Seat_V55.html"

def proof(browser, width, height, work):
    page = browser.new_page(viewport=dict(width=width, height=height), reduced_motion="reduce")
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(7000)
    page.goto(PAGE.as_uri())
    root = page.locator('#coach')
    def button(code):
        return root.locator(f'button[data-id="{code}"]:visible').first
    def click(code):
        button(code).click()
    def capture(which):
        if os.getenv("SCREENSHOT55"):
            page.screenshot(path=os.environ["SCREENSHOT55"].format(width=width, scene=which))
    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('ebb-seat-55-e1'))")
    def fits():
        assert root.locator('.frame').evaluate('(n)=>n.scrollWidth<=n.clientWidth+1')
        assert root.locator('.scene svg').count() == 4
    fits()
    capture('title')
    click('history0')
    click('board')
    click('sound')
    assert 'Sound on' in button('sound').inner_text()
    count = 0
    setups = 0
    while not button('close').is_visible() or not root.locator('footer h2').count():
        count += 1
        assert count < 110
        fits()
        if button('ready').is_visible():
            setups += 1
            if setups == 1:
                click('vestibule')
                click('turn')
                click('screen')
                click('family')
                capture('curtain')
                snapshot = saved()
                page.reload()
                click('resume')
                assert saved() == snapshot
                assert button('family').get_attribute('aria-pressed') == 'true'
            else:
                click('june')
                click('vestibule')
                assert button('ready').is_disabled()
                click('beth')
                assert button('ready').is_enabled()
                capture('phone')
            click('ready')
        elif button('go').is_visible():
            page.keyboard.press('e')
        else:
            choice = next(k for k in ('alone','back','ride','glass') if button(k).is_visible())
            click(choice)
        if count == 4:
            for _ in range(5):
                page.keyboard.press('z')
                fits()
            assert saved()['weather'] == 0
            capture('seats')
    assert setups == 2
    assert 'After-hours returns' in root.locator('footer h2').inner_text()
    click('notes')
    entries = root.locator('.notes').inner_text()
    assert 'Ada' in entries and 'cheap seats' not in entries
    page.keyboard.press('Escape')
    capture('landing')
    with page.expect_download() as take:
        click('export')
    path = Path(work) / f"coach-{width}.json"
    take.value.save_as(path)
    assert json.loads(path.read_text()) == saved()
    click('close')
    root.locator('input[type=file]').set_input_files(path)
    click('board')
    assert 'After-hours returns' in root.locator('footer h2').inner_text()
    assert not errors, errors
    print('Coach 04', width, height, count, 'steps passed')
    page.close()

if __name__ == '__main__':
    with sync_playwright() as p, TemporaryDirectory() as work:
        options = {"executable_path": os.environ["CHROME_BIN"]} if os.getenv("CHROME_BIN") else {}
        browser = p.chromium.launch(**options)
        for size in [(1440, 900), (390, 844)]:
            proof(browser, *size, work)
        browser.close()
