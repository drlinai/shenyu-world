# 給 index.html 的每個 script/css 加上 ?v=內容雜湊：檔案有改才換網址，手機不會一直用舊快取。每次推上線前跑一次。
import re,hashlib,os,sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
s=open('index.html',encoding='utf8',newline='').read()
def f(m):
    a,p=m.group(1),m.group(2)
    if not os.path.exists(p): return m.group(0)
    return f'{a}="{p}?v={hashlib.md5(open(p,"rb").read()).hexdigest()[:8]}"'
t=re.sub(r'(src|href)="((?:js|css|data)/[^"?]+)(?:\?v=[0-9a-f]+)?"',f,s)
# 讀取畫面（使用者 2026-12-06：第一次進遊戲要有 % 讀取條）：每個要載入的檔案寫上大小（位元組），讀取條照實際下載量算百分比
def z(m):
    p=m.group(1)
    return f'<script type="text/plain" data-load src="{p}?v={m.group(2)}" data-sz="{os.path.getsize(p) if os.path.exists(p) else 1}">'
t=re.sub(r'<script type="text/plain" data-load src="([^"?]+)\?v=([0-9a-f]+)"(?: data-sz="\d+")?>',z,t)
open('index.html','w',encoding='utf8',newline='').write(t);print('stamped',len(re.findall(r'\?v=',t)))
