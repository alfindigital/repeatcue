from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome')
 for width in [360,1280]:
  p=b.new_page(viewport={'width':width,'height':850})
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(5000)
  p.goto(sys.argv[1] if len(sys.argv)>1 else Path('index.html').resolve().as_uri())
  assert p.locator('.num').first.inner_text()=='50%'
  p.click('#lang')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  req=[]
  p.on('request',lambda r:req.append(r.url))
  p.set_input_files('#file',dict(name='sample.csv',mimeType='text/csv',buffer=b'name,order_id,phone,date,total\nAna,a,08123456789,2024-01-01,100\nAna,b,+628123456789,2024-01-02,12.50\nAna,b,628123456789,2024-01-02,12.50\nAna,c,08123456788,2024-01-02,25'))
  p.wait_for_selector('#identity')
  assert p.locator('.num').all_inner_texts()==['50%','2','137.5']
  p.select_option('#segment',index=1)
  assert p.locator('tbody tr').count()==1
  with p.expect_download() as d:p.click('#export')
  assert '628123456789' in d.value.path().read_text(encoding='utf8')
  p.click('#reset')
  assert not errors and not req,(errors,req)
  print(width,'OK')
 b.close()
