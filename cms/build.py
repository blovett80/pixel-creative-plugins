"""Build both local CMS plugins from the shared media client."""
import json
from pathlib import Path
from sys import argv
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent
client = (root.parent / 'client.js').read_text() + '\n' + (root/'service.cjs').read_text()
panel = (root/'panel.js').read_text()
license_text = (root.parent/'LICENSE').read_text()
target = Path(argv[1])

with ZipFile(target/'pixel-cms.zip','w',compression=ZIP_DEFLATED) as out:
    out.write(root/'README.md','README.md')
    out.writestr('strapi/pixel-media/package.json',json.dumps({
        'name':'strapi-plugin-pixel-media','version':'0.1.1','license':'MIT',
        'strapi':{'kind':'plugin','name':'pixel-media','displayName':'Pixel Media'}
    },indent=2))
    out.writestr('strapi/pixel-media/LICENSE', license_text)
    out.writestr('strapi/pixel-media/service.cjs',client)
    out.writestr('strapi/pixel-media/panel.js',panel)
    out.write(root/'strapi-server.cjs','strapi/pixel-media/strapi-server.js')
    out.write(root/'strapi-admin.js','strapi/pixel-media/strapi-admin.js')
    for kind in ['endpoint','module']:
        name='directus-extension-pixel-media-'+kind
        folder='directus/'+name+'/'
        out.writestr(folder+'package.json',json.dumps({
            'name':name,'version':'0.1.1','license':'MIT','type':'module',
            'directus:extension':{'type':kind,'path':'index.js','source':'index.js','host':'^11.0.0'}
        },indent=2))
        out.writestr(folder+'LICENSE',license_text)
        if kind=='module':
            body=(root/'module.js').read_text().replace("import {mount} from './panel.js';",panel.replace('export function mount','function mount'))
        else:
            out.writestr(folder+'service.cjs',client)
            body=(root/'endpoint.cjs').read_text().replace("const handle=require('./service.cjs');","import handle from './service.cjs';").replace('module.exports=', 'export default ')
        out.writestr(folder+'index.js',body)
