"""Login flows and an empty CRM in Chromium, served with the real security headers. python3 tests/browser.test.py"""
import asyncio, json, os, threading, http.server, sys
from playwright.async_api import async_playwright
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); heads = json.load(open(root + '/vercel.json'))['headers'][0]['headers']; config = [200, {'url': 'https://x.supabase.co', 'key': 'sb_publishable_x'}]
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a): super().__init__(*a, directory=root + '/public')
    def log_message(s, *a): pass
    def end_headers(s):
        for h in heads:
            if h['key'] != 'Strict-Transport-Security': s.send_header(h['key'], h['value'])
        super().end_headers()
    def do_GET(s):
        if s.path == '/api/config': s.send_response(config[0]); s.send_header('Content-Type', 'application/json'); s.end_headers(); s.wfile.write(json.dumps(config[1]).encode())
        elif 'vendor/supabase' in s.path and 'real' not in s.path: s.send_response(200); s.send_header('Content-Type', 'text/javascript'); s.end_headers(); s.wfile.write(open(root + '/tests/fake-supabase.js', 'rb').read())
        else: super().do_GET()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/'; bad = []
def ck(n, v): print('ok  ' if v else 'FAIL', n); v or bad.append(n)
out = sys.argv[1] if len(sys.argv) > 1 else None
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); errs = []
    async def page(w=1280, h=820):
        g = await b.new_page(viewport=dict(width=w, height=h)); g.on('pageerror', lambda e: errs.append(str(e))); g.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'fonts.g' not in m.text and 'ERR_' not in m.text and '503' not in m.text else None); return g
    async def shot(g, n):
        if out: await g.screenshot(path=f'{out}/{n}.png')
    H1 = lambda g: g.inner_text('#gate h1'); W = lambda g, ms=200: g.wait_for_timeout(ms)
    g = await page(); await g.goto(U); await W(g); ck('starts at sign in', await H1(g) == 'Sign in'); ck('CRM hidden', not await g.is_visible('#nav')); await shot(g, 'signin')
    await g.fill('#g-e', 'hello@sterlingwork.co.uk'); await g.fill('#g-p', 'wrong'); await g.click('.main >> nth=0') if False else await g.press('#g-p', 'Enter'); await W(g); ck('wrong password refused', "don't match" in await g.inner_text('#g-msg'))
    await g.fill('#g-p', 'right-password'); await g.press('#g-p', 'Enter'); await W(g); ck('first time asks for two-step', 'two-step' in await H1(g)); await shot(g, 'enroll')
    ck('still hidden', not await g.is_visible('#nav')); await g.fill('#g-code', '000000'); await g.press('#g-code', 'Enter'); await W(g); ck('wrong code refused', "didn't work" in await g.inner_text('#g-msg'))
    await g.fill('#g-code', '123 456'); await g.press('#g-code', 'Enter'); await W(g, 400); ck('CRM opens empty', await g.inner_text('main h1') == 'Your pipeline starts here' and await g.locator('#gate').count() == 0); await shot(g, 'empty')
    for v in ['dashboards','pipeline','leads','companies','quotes','forecast','campaigns','reports','tasks','calendar','templates','agents','automations','connections','setup']:
        await g.evaluate(f"location.hash='{v}'"); await W(g, 90); t = await g.inner_text('main'); ck('empty ' + v, len(t) > 10 and not any(x in t for x in ['Hannah', 'Raj', 'sample', 'undefined', 'NaN']))
        if v in ('agents', 'leads', 'reports'): await shot(g, 'empty_' + v)
    ck('no sample banner', not await g.is_visible('#flag'))
    await g.evaluate("location.hash='leads'"); await W(g); await g.click('#addbtn'); await g.fill('#f-name', 'Real Lead'); await g.fill('#f-email', 'real@lead.test'); await g.click('#f-save'); await W(g); ck('lead saved to the database', await g.evaluate("Object.values(__rows).some(r=>r.name==='Real Lead')"))
    await g.evaluate("__push('INSERT',{collection:'contacts',id:'z1',data:{name:'From Phone',stage:'new',created:new Date().toISOString(),log:[]}})"); await W(g); ck('live update from another device', 'From Phone' in await g.inner_text('#rows'))
    await g.evaluate("__push('DELETE',{collection:'contacts',id:'z1'})"); await W(g); ck('live delete', 'From Phone' not in await g.inner_text('#rows'))
    await g.reload(); await W(g, 400); ck('stays signed in and keeps records', 'Real Lead' in await g.inner_text('main'))
    await g.evaluate("location.hash='setup'"); await W(g); await g.click('#restore'); await g.set_input_files('#b-file', files=[dict(name='b.json', mimeType='application/json', buffer=b'nope')]); await W(g); ck('bad backup refused', "isn't a CRM backup" in await g.inner_text('#b-msg'))
    await g.set_input_files('#b-file', files=[dict(name='b.json', mimeType='application/json', buffer=json.dumps({'tasks': {'t1': {'title': 'Restored task', 'done': False}}, 'evil': {'x': {'a': 1}}}).encode())]); await W(g); ck('backup read', '1 records' in await g.inner_text('#b-msg')); await g.click('#b-go'); await W(g, 300); await g.evaluate("location.hash='tasks'"); await W(g); ck('backup restored', 'Restored task' in await g.inner_text('main'))
    async with g.expect_download() as d: await g.evaluate("act.backup()")
    ck('backup downloads', (await d.value).suggested_filename.endswith('.json'))
    await g.evaluate("window.__down=true"); await g.fill('#t-title', 'Lost'); await g.click('#taskform .main'); await W(g); ck('failed save is reported', "didn't save" in await g.inner_text('#toast')); await g.evaluate("window.__down=false")
    await g.click('#signout'); await W(g, 400); ck('signed out', await H1(g) == 'Sign in' and 'Real Lead' not in await g.content())
    await g.fill('#g-e', 'a@b.co'); await g.fill('#g-p', 'right-password'); await g.press('#g-p', 'Enter'); await W(g); ck('next time asks for the code', await H1(g) == 'Enter your code'); await g.click('#g-out'); await W(g, 300); ck('can switch account', await H1(g) == 'Sign in')
    await g.click('#g-forgot'); await g.fill('#g-e', 'a@b.co'); await g.press('#g-e', 'Enter'); await W(g); ck('reset message', 'on its way' in await g.inner_text('#g-msg'))
    i = await page(390, 780); await i.goto(U + '#access_token=x&type=invite'); await W(i, 300); ck('invite asks for a password', 'Choose a password' in await H1(i)); await shot(i, 'invite'); await i.fill('#g-p', 'long-enough-one'); await i.fill('#g-p2', 'different-one-x'); await i.press('#g-p2', 'Enter'); await W(i); ck('mismatch caught', "don't match" in await i.inner_text('#g-msg')); await i.fill('#g-p2', 'long-enough-one'); await i.press('#g-p2', 'Enter'); await W(i); ck('then two-step', 'two-step' in await H1(i)); ck('fits a phone', await i.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0)
    s = await page(); await s.goto(U); await s.evaluate("sessionStorage.setItem('st',JSON.stringify({in:true,aal:'aal2',stranger:true,factor:[{id:'f',status:'verified'}]}))"); await s.reload(); await W(s, 300); ck('uninvited account blocked', "don't have access" in await H1(s))
    config[:] = [503, {'error': 'not_configured'}]; n = await page(); await n.goto(U); await W(n); ck('missing settings explained', await H1(n) == 'Almost there')
    print('errors', errs); errs and bad.append('errors'); await b.close()
asyncio.run(main()); sys.exit(1 if bad else 0)
