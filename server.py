import argparse
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from os import fstat
from pathlib import Path
from stat import S_ISREG
from urllib.parse import quote, urlsplit


ROOT = Path(__file__).resolve().parent
ISSUE_DIRECTORY = ROOT / 'issue-data'
MAX_BYTES = 15 * 1024 * 1024
EXTENSIONS = {'.xlsx', '.xlsm', '.csv'}
STATIC_PATHS = {'/', '/index.html', '/style.css', '/app.js', '/import.js',
                '/vendor/xlsx.full.min.js'}


def newest_issue_file():
    candidates = []
    for entry in ISSUE_DIRECTORY.iterdir():
        if entry.name.startswith(('.', '~$')) or entry.suffix.lower() not in EXTENSIONS:
            continue
        try:
            info = entry.lstat()
        except FileNotFoundError:
            continue
        if S_ISREG(info.st_mode):
            candidates.append((entry, info))
    return max(candidates, key=lambda item: (item[1].st_mtime_ns, item[0].name), default=None)


def file_version(info):
    return info.st_ino, info.st_size, info.st_mtime_ns, info.st_ctime_ns


class DashboardHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == '/api/issues/latest':
            self.send_latest_issue_file()
        elif path in STATIC_PATHS:
            super().do_GET()
        else:
            self.send_error(404)

    def do_HEAD(self):
        if urlsplit(self.path).path in STATIC_PATHS:
            super().do_HEAD()
        else:
            self.send_error(404)

    def send_latest_issue_file(self):
        if self.headers.get('Sec-Fetch-Site') not in (None, 'same-origin', 'none'):
            self.send_error(403)
            return
        if self.server.server_address[0] == '127.0.0.1':
            port = self.server.server_port
            if self.headers.get('Host') not in (f'localhost:{port}', f'127.0.0.1:{port}'):
                self.send_error(403)
                return
        try:
            latest = newest_issue_file()
            if latest is None:
                self.send_issue_response(204)
                return
            path, info = latest
            if info.st_size > MAX_BYTES:
                self.send_issue_response(413)
                return
            version = (path.name, file_version(info))
            tag = '"' + sha256(repr(version).encode()).hexdigest() + '"'
            if self.headers.get('If-None-Match') == tag:
                self.send_issue_response(304, tag=tag)
                return
            with path.open('rb') as handle:
                data = handle.read(MAX_BYTES + 1)
                current = fstat(handle.fileno())
            if not data or len(data) != info.st_size or file_version(current) != version[1]:
                self.send_issue_response(409)
                return
        except OSError:
            self.send_issue_response(409)
            return
        self.send_issue_response(200, data=data, name=path.name, tag=tag)

    def send_issue_response(self, status, *, data=None, name=None, tag=None):
        self.send_response(status)
        self.send_header('X-Issue-Feed', '1')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        if tag:
            self.send_header('ETag', tag)
        if data is not None:
            self.send_header('Content-Type', 'application/octet-stream')
            self.send_header('Content-Length', str(len(data)))
            self.send_header('X-Issue-Filename', quote(name))
        self.end_headers()
        if data is not None:
            self.wfile.write(data)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Serve Issue Desk and its issue-data folder.')
    parser.add_argument('--bind', default='127.0.0.1')
    parser.add_argument('--port', default=3000, type=int)
    args = parser.parse_args()
    ISSUE_DIRECTORY.mkdir(exist_ok=True)
    with ThreadingHTTPServer((args.bind, args.port), DashboardHandler) as server:
        print(f'Issue Desk  http://{args.bind}:{server.server_port}/', flush=True)
        server.serve_forever()
