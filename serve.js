
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const port = Number(process.env.PORT ?? 4173);
const publicPath = /^(?:\/index\.html|\/src\/(?:core|education|ui|visualization)\/[a-z-]+\.(?:js|css))$/;
const contentType = { html:'text/html', js:'text/javascript', css:'text/css' };
createServer(async (request,response)=>{
  const url = new URL(request.url,'http://localhost');
  const path = url.pathname === '/' ? '/index.html' : url.pathname;
  if (!['GET','HEAD'].includes(request.method) || !publicPath.test(path)) {
    response.writeHead(404).end();
    return;
  }
  try {
    const data = await readFile(fileURLToPath(new URL('.' + path, import.meta.url)));
    response.writeHead(200, {
      'content-type':contentType[path.split('.').at(-1)] + '; charset=utf-8',
      'x-content-type-options':'nosniff',
    });
    response.end(request.method === 'HEAD' ? undefined : data);
  } catch (error) {
    response.writeHead(error.code==='ENOENT'?404:500).end();
  }
}).listen(port,'127.0.0.1',()=>console.log('HF Explorer · http://127.0.0.1:' + port));
