"""Browser smoke test. Requires Playwright, Chromium and a running serve.py."""
from playwright.sync_api import sync_playwright
import json,os
from pathlib import Path

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium')
    page=browser.new_page()
    page.goto(f"http://127.0.0.1:{os.getenv('FRAMEFLOW_PORT',8791)}/")
    page.locator('#file').set_input_files(str(Path(__file__).with_name('demo.webm')))
    page.wait_for_function('document.querySelector("video").readyState>=2')
    page.locator('#analyze').click()
    page.wait_for_function('!document.querySelector("#analyze").disabled')
    assert page.locator('#timeline article').count()==5
    page.locator('#timeline input').first.fill('Start coding')
    with page.expect_download() as out: page.locator('#json').click()
    steps=json.loads(out.value.path().read_text())['steps']
    assert steps[0]['title']=='Start coding'
    assert all(a['seconds']<b['seconds'] for a,b in zip(steps,steps[1:]))
    browser.close()
