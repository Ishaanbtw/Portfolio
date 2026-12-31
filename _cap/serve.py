import http.server,os,sys
R=os.environ['SITE'];os.chdir(R)
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p):
        f=super().translate_path(p)
        if os.path.isdir(f) and os.path.exists(f+'/index.html'): return f+'/index.html'
        return f if os.path.exists(f) else (R+'/punch-app/index.html' if p.startswith('/punch-app/') and '.' not in p.split('?')[0] else f+'.html')
    def log_message(s,*a): pass
http.server.ThreadingHTTPServer(('',8124),H).serve_forever()
