import http.server,sys,os,socket
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control','no-store'); super().end_headers()
    def log_message(self,*a): pass
if __name__=='__main__':
    host=sys.argv[1] if len(sys.argv)>1 else '127.0.0.1'; port=int(sys.argv[2]) if len(sys.argv)>2 else 8123
    os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
    if host=='0.0.0.0':
        try:
            s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM); s.connect(('192.168.0.1',9)); ip=s.getsockname()[0]; s.close()
        except OSError: ip='<this-pc-ip>'
        print('Phone / tablet (same Wi-Fi):  http://%s:%d/'%(ip,port))
    print('This PC:  http://localhost:%d/'%port); print('Ctrl+C to stop')
    http.server.ThreadingHTTPServer((host,port),H).serve_forever()
