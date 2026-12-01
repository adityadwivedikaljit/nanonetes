"""Resource adapter for canon-import.py. No networking, scripts, screenshots or general filesystem resolver."""
import base64, hashlib, html, json, os, re, stat
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree as ET

BASE='/studio/canon-data/'
MAX_FILE=24*1024*1024
TYPES={'png','jpg','jpeg','webp','gif','avif','svg','woff','woff2','ttf','otf','mp4','webm','ico','bin'}
MEDIA=r'(?:png|jpe?g|webp|gif|avif|svg|woff2?|ttf|otf|mp4|webm|ico|bin)'

def digest(b):return hashlib.sha256(b).hexdigest()

def regular(p):
    # Reject both leaf and intermediate symlinks (even if they point inside an allowed tree).
    if any(x.is_symlink() for x in (p,*p.parents)):raise ValueError(f'symlink refused: {p}')
    fd=os.open(p,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK)
    with os.fdopen(fd,'rb') as f:
        s=os.fstat(f.fileno());
        if not stat.S_ISREG(s.st_mode) or s.st_size>MAX_FILE:raise ValueError(f'nonregular or oversized: {p}')
        b=f.read(MAX_FILE+1)
        if len(b)!=s.st_size:raise ValueError(f'input changed during read: {p}')
        return b

def media_type(b):
    for prefix,suffix in [(b'\x89PNG\r\n\x1a\n','png'),(b'\xff\xd8\xff','jpg'),(b'GIF87a','gif'),(b'GIF89a','gif'),(b'wOF2','woff2'),(b'wOFF','woff'),(b'OTTO','otf'),(b'\0\1\0\0','ttf'),(b'\0\0\1\0','ico'),(b'\x1a\x45\xdf\xa3','webm')]:
        if b.startswith(prefix):return suffix
    if b.startswith(b'RIFF') and b[8:12]==b'WEBP':return 'webp'
    if b[4:8]==b'ftyp':return 'avif' if b[8:12] in (b'avif',b'avis') else 'mp4'
    if b'<svg' in b[:1800].lower():
        # Publicly served SVG must not execute on direct navigation or load external subresources.
        if re.search(br'<!entity\b|<\?xml-stylesheet|@import\b',b,re.I):return None
        try:root=ET.fromstring(b)
        except (ET.ParseError,ValueError):return None
        if root.tag.split('}')[-1]!='svg':return None
        for el in root.iter():
            if el.tag.split('}')[-1].lower() in ('script','foreignobject','iframe','animate','set','animatetransform'):return None
            for key,val in el.attrib.items():
                key=key.split('}')[-1].lower()
                if key.startswith('on') or key in ('src','href','base') and not val.startswith('#'):return None
            for text in [el.text or '',*el.attrib.values()]:
                if re.search(r'''url\(\s*['"]?\s*(?![#'"\s])''',text,re.I):return None
        return 'svg'
    return None

CSS_URL=re.compile(r'''/\*[\s\S]*?\*/|\burl\(\s*(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'|([^()\s][^()]*?))\s*\)''',re.I)
IMPORT=re.compile(r'''@import\s+(?:url\(\s*)?(?:"([^"]*)"|'([^']*)'|([^;\s)]+))\s*\)?[^;]*;''',re.I)
ATTR=re.compile(r'''(\s+)([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?''')
# Reviewed public passive-media origins present in this snapshot. No DNS checks or network.
# Unknown domains (including redirect/metadata proxies), signed URLs, IPs, userinfo and
# non-default ports are never opt-in. The renderer must still enforce its local-by-default CSP.
LINK_HOSTS=set('cdn.21st.dev assets.21st.dev i.pravatar.cc api.dicebear.com uiverse.io images.unsplash.com www.thiings.co cdn.simpleicons.org vercel.com cdn.shadcnstudio.com avatars.spaceui.one motion-primitives.com hirael.com store.jasonmohabali.com d8j0ntlcm91z4.cloudfront.net assets.codepen.io pro-section.ui-layouts.com picsum.photos randomuser.me res.cloudinary.com kedhar-components.pages.dev raw.githubusercontent.com lookaside.facebook.com notion-avatars.netlify.app ui.aceternity.com github.com images.shadcnspace.com img.icons8.com i.ibb.co via.placeholder.com kikxai.netlify.app scontent.forn3-5.fna.fbcdn.net svgl.app www.hdwallpapers.in bundui-images.netlify.app assets.unicorn.studio images.beta.cosmos.so i.scdn.co grainy-gradients.vercel.app upload.wikimedia.org cdn.dribbble.com'.split())
CREDENTIAL=re.compile(r'(?:^|[?&;])(?:[^=&]*(?:secret|token|signature|credential|api[_-]?key)|sig|key-pair-id|policy)=',re.I)

class Resources:
    def __init__(self,workspace,folder,public,files,ledger,mirror):
        self.ws,self.folder,self.public,self.files,self.ledger,self.mirror=workspace,folder,public,files,ledger,mirror
        self.assets=set();self.issues=set();self.notes=set();self.linked=set()
    def fail(self,v,reason):
        if CREDENTIAL.search(v) or re.match(r'^https?://[^/]+@',v,re.I):v='[credential-bearing URL omitted; sha256:'+digest(v.encode())+']'
        self.issues.add((reason,v if len(v)<=2048 else v[:160]+'… sha256:'+digest(v.encode())));return 'data:,'
    def store(self,b,origin,v):
        ext=media_type(b)
        if not ext:return self.fail(v,'unsupported or active media')
        rel='assets/'+digest(b)+'.'+ext; dst=self.public/rel
        if not dst.exists():dst.write_bytes(b)
        self.ledger.setdefault(rel,set()).add(origin);self.assets.add(rel);return BASE+rel
    def url(self,v,context='media',allow_linked=True):
        v=v.strip()
        if not v or v.startswith('#'):return v
        if v=='data:,':return v
        if v.lower().startswith('data:'):
            h,sep,body=v.partition(',')
            if not sep or not re.match(r'^data:(?:image/|font/|audio/|video/|application/(?:font|x-font))',h,re.I):return self.fail(v,'unsupported data URL')
            if ';base64' in h.lower() and len(body)>768:
                if body.startswith(h+','):
                    self.notes.add('removed duplicated base64 MIME prefix');body=body[len(h)+1:]
                try:b=base64.b64decode(re.sub(r'\s','',body),validate=True)
                except ValueError:return self.fail(v,'invalid base64')
                return self.store(b,'embedded:'+str(self.folder.relative_to(self.ws))+'/'+context,v)
            return v
        if '\0' in v or '\\' in v:return self.fail(v,'malformed source URL')
        try:u=urlsplit(v);path=unquote(u.path)
        except ValueError:return self.fail(v,'malformed source URL')
        if u.scheme in ('http','https') or u.netloc:
            if u.netloc not in ('127.0.0.1:8800','localhost:8800'):
                # Same cache algorithm as canon/_work/heroes/localize.py. Exact URL only; no basename guessing.
                ext=Path(path).suffix.lower().lstrip('.');ext=ext if ext in TYPES else 'png'
                p=self.ws/'canon/_assets/heroes'/(digest(v.encode())[:20]+'.'+ext)
                if not p.is_file():
                    h=re.fullmatch(r'/assets/(?:mirror/[0-9a-f]{2}|localized|localized/[0-9a-f]{2})/([0-9a-f]{64})\.[a-zA-Z0-9]+',path)
                    same=self.mirror.get(h[1]) if h and u.hostname=='cdn.21st.dev' else None
                    if same:p=same
                    else:
                        # Every resource-bearing use must be passive. No hostname guessing, port,
                        # URL userinfo, control characters, private IPs, signed URLs or nested URLs.
                        safe=allow_linked and u.scheme=='https' and u.netloc.lower() in LINK_HOSTS and not CREDENTIAL.search(unquote(v)) and not re.search(r'[\x00-\x20<>"\\]',v) and not re.search(r'(?:https?:|//)',unquote(u.query),re.I)
                        if safe:
                            self.linked.add(v);self.fail(v,'linked passive HTTPS media; unavailable offline');return v
                        return self.fail(v,'remote resource disabled')
            else:p=None
        elif u.scheme:return self.fail(v,'nonportable URL scheme')
        else:p=None
        if p is None:
            path=re.sub(r'^(?:\.\./)+(?=(?:_assets/|open-ui-repos/_repos/))','',path)
            parts=Path(path.lstrip('/')).parts
            if any(s.startswith('.') or ':' in s for s in parts):return self.fail(v,'outside approved media roots')
            key=path.lstrip('/')
            if key.startswith('canon/'):key=key[len('canon/'):]
            if key.startswith('_assets/'):p=self.ws/'canon'/key
            elif re.match(r'^open-ui-repos/_repos/(?:opensourceui/public/|nvidia-elements/themes/package/dist/fonts/)',key):p=self.ws/key
            elif key.startswith('components/'+self.folder.name+'/'):
                rest=key.split('/',2)[2]
                if rest.startswith('/'):return self.fail(v,'outside approved media roots')
                p=self.folder/rest
            elif path.startswith('/') or key.startswith('components/'):return self.fail(v,'outside approved media roots')
            else:p=self.folder/key
        if p.suffix.lower().lstrip('.') not in TYPES or re.fullmatch(r'(?:render(?:_.*)?|reference(?:_.*)?)\.png',p.name,re.I):return self.fail(v,'not a redistributable media input')
        if not p.is_file():return self.fail(v,'local media absent')
        b=regular(p);origin=str(p.relative_to(self.ws));self.files[origin]=digest(b)
        resolved=self.store(b,origin,v)
        return resolved+('#'+u.fragment if u.fragment and resolved.startswith(BASE) else '')
    def css(self,s):
        def drop(m):
            v=next(v for v in m.groups() if v is not None)
            if v:self.fail(v,'stylesheet import unavailable offline')
            else:self.notes.add('removed empty stylesheet import')
            return '/* offline: upstream stylesheet import omitted */'
        s=IMPORT.sub(drop,s)
        def sub(m):
            v=next((x for x in m.groups() if x is not None),None)
            if v is None or v.startswith(('#','var(')):return m[0]
            dest=self.url(v,'component.css');return m[0] if dest==v else 'url("'+dest+'")'
        return CSS_URL.sub(sub,s)
    def js_source(self,s):
        # Expand the known original string concatenations before rewriting literals so post-mount
        # carousel navigation uses the same local assets as the first HTML frame.
        for name,v in re.findall(r'const (IMG_BASE|ASSET_BASE) = "([^"\n]+)";',s):
            s=re.sub(r'\b'+name+r'\s*\+\s*"([\w./-]+)"',lambda m:json.dumps(v+m[1]),s)
        def array(m):
            stem,ext=m[1],m[2]; n=re.search(r'Array\.from\(\{ length: (\d+) \}',s[:m.start()][-130:]);
            if not n:raise ValueError('unrecognized numbered asset generator '+self.folder.name)
            return json.dumps([self.url(stem+str(i)+ext,'component.ts') for i in range(int(n[1]))],separators=(',',':'))+'[i]'
        s=re.sub(r'"(components/[^"\n]+/img-)"\s*\+\s*i\s*\+\s*"(\.jpg)"',array,s)
        pat=r'''(["'])([^"'\s<>`]+\.''' + MEDIA + r'''(?:\?[^"'\s<>`]*)?)\1'''
        def lit(m):
            v=m[2];return m[0] if v.startswith(BASE) or v.startswith('.') and '/' not in v else json.dumps(self.url(v,'component.ts'))
        s=re.sub(pat,lit,s,flags=re.I)
        if re.search(r'\bfetch\s*\(',s):
            # Both known controllers already implement their own offline fallback on rejection.
            if self.folder.name not in ('21st-dev__ui__github-activity__19252','21st-dev__ui__github-graph__17289'):raise ValueError('review new network-dependent controller: '+self.folder.name)
            urls=re.findall(r'["\'](https?://[^"\']+)["\']',s);self.fail(urls[0] if urls else 'fetch','live API disabled; original saved-state fallback');s=re.sub(r'\bfetch\s*\(', '((..._args: unknown[]) => Promise.reject(new Error("Offline snapshot")))(',s)
        return s

class Markup(HTMLParser):
    """Patch real attribute spans, not unrelated source text/escaped examples/data attributes."""
    def __init__(self,r,s):
        super().__init__(convert_charrefs=False);self.r=r;self.text=s;self.lines=[0]+[m.end() for m in re.finditer('\n',s)];self.edits=[];self.script=None;self.style=False
    def pos(self):line,col=self.getpos();return self.lines[line-1]+col
    def start(self,t,attrs):
        raw=self.get_starttag_text();start=self.pos()
        if t=='script':self.script=start;self.r.notes.add('HTML inline script omitted; compiled TS is the executable');return
        if t=='style':self.style=True
        if t=='base':self.edits.append((start,start+len(raw),''));return
        def attr(m):
            k=m[2].lower();v=next((html.unescape(i) for i in m.groups()[2:] if i is not None),None)
            if v is None:return m[0]
            if k.startswith('on'):
                self.r.notes.add('HTML inline event attributes removed');return ''
            if k=='style':dest=self.r.css(v)
            elif k=='srcdoc':
                doc=Markup(self.r,v);dest=doc.run()
            elif k in ('src','poster','background') or k=='data' and t=='object' or k in ('href','xlink:href') and t not in ('a','section','button','input') or k in ('data-avatar','data-image') and '/' in v:dest=self.r.url(v,'component.html',allow_linked=t in ('img','source','image','audio','video','feimage') or k=='data-avatar')
            elif k=='srcset':
                if 'data:' in v:raise ValueError('review data URI in srcset: '+self.r.folder.name)
                dest=', '.join(' '.join([self.r.url(u[0],'component.html'),*u[1:]]) for x in v.split(',') if (u:=x.strip().split()))
            elif k in ('href','action','formaction') and re.match(r'\s*(?:javascript|data|file):',v,re.I):dest='#'
            else:return m[0]
            return m[0] if dest==v else m[1]+m[2]+'="'+html.escape(dest,quote=True)+'"'
        new=ATTR.sub(attr,raw)
        if t=='iframe' and not any(k=='sandbox' for k,v in attrs):new=new[:-1]+' sandbox="">'
        if new!=raw:self.edits.append((start,start+len(raw),new))
    handle_starttag=start
    handle_startendtag=start
    def handle_endtag(self,t):
        if t=='style':self.style=False
        if t=='script' and self.script is not None:self.edits.append((self.script,self.text.index('>',self.pos())+1,''));self.script=None
    def handle_data(self,s):
        if self.style:
            dest=self.r.css(s)
            if dest!=s:self.edits.append((self.pos(),self.pos()+len(s),dest))
    def run(self):
        self.feed(self.text);self.close()
        if self.script is not None:self.edits.append((self.script,len(self.text),''))
        end=0;out=[]
        for a,b,v in self.edits:
            if a<end:raise ValueError('overlapping HTML edits')
            out.extend((self.text[end:a],v));end=b
        return ''.join(out)+self.text[end:]
