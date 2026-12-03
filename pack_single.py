# -*- coding: utf-8 -*-
"""
把 真纪露营_源码照抄版.html 打包成单个自包含 HTML。

- three / addons / ez-tree 全部用 esbuild 打成一个 bundle
- 天空全景图、真纪模型、Quaternius 树全部转 base64 内联
- 产物可以直接双击（file://）打开，不再需要本地 http 服务

用法：  python pack_single.py
输出：  真纪露营_单文件版.html
"""
import base64
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, '真纪露营_源码照抄版.html')
OUT = os.path.join(ROOT, '真纪露营_单文件版.html')


def data_url(rel_path, mime):
    full = os.path.join(ROOT, rel_path.replace('/', os.sep))
    with open(full, 'rb') as f:
        raw = f.read()
    return 'data:%s;base64,%s' % (mime, base64.b64encode(raw).decode('ascii')), len(raw)


def main():
    html = open(SRC, encoding='utf-8').read()

    m = re.search(r'<script type="module">(.*?)</script>', html, re.S)
    if not m:
        sys.exit('没找到 module 脚本')
    js = m.group(1)

    # 1) 模块路径改成相对路径，交给 esbuild 打包
    js = js.replace("from 'three/addons/", "from './vendor3d/addons/")
    js = js.replace("from 'three';", "from './vendor3d/three.module.js';")

    anchor = "import { EzTree, createEzTreeLibrary } from './ez-tree.js';"
    if anchor not in js:
        sys.exit('没找到 ez-tree 的 import，模板变了')
    js = js.replace(anchor, anchor + "\nconst ASSETS = window.__ASSETS__;", 1)

    # 2) 运行时资源换成内联 data URL
    js = js.replace("new THREE.TextureLoader().load('./sky/day-sky.jpg')",
                    "new THREE.TextureLoader().load(ASSETS.sky)")
    js = js.replace("loader.load('./trees/'+f,", "loader.load(ASSETS.trees[f],")
    js = js.replace("loader.load('./maki_camping.glb',", "loader.load(ASSETS.maki,")

    app = os.path.join(ROOT, '_build_app.js')
    open(app, 'w', encoding='utf-8').write(js)

    # 3) esbuild 打包（three 的 bare specifier 用 alias 解析）
    bundle_path = os.path.join(ROOT, '_bundle.js')
    cmd = ('npx --yes esbuild _build_app.js --bundle --format=iife --minify '
           '--target=es2020 --alias:three=./vendor3d/three.module.js '
           '--outfile=_bundle.js')
    r = subprocess.run(cmd, cwd=ROOT, shell=True, capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stdout)
        print(r.stderr)
        sys.exit('esbuild 失败')
    bundle = open(bundle_path, encoding='utf-8').read()
    # 内联进 HTML 时不能出现字面量 </script>
    bundle = bundle.replace('</script>', '<\\/script>')

    # 4) 资源转 base64
    sky, sky_n = data_url('sky/day-sky.jpg', 'image/jpeg')
    maki, maki_n = data_url('maki_camping.glb', 'model/gltf-binary')
    tree_names = sorted(set(re.findall(r'(quaternius_cc0-[A-Za-z0-9\-]+\.glb)', js)))
    trees = {}
    trees_n = 0
    for name in tree_names:
        url, n = data_url('trees/' + name, 'model/gltf-binary')
        trees[name] = url
        trees_n += n

    assets = {'sky': sky, 'maki': maki, 'trees': trees}
    assets_js = 'window.__ASSETS__=' + json.dumps(assets, ensure_ascii=False) + ';'
    assets_js = assets_js.replace('</script>', '<\\/script>')

    # 5) 拼回 HTML
    out = html
    out = re.sub(r'<script type="importmap">.*?</script>\s*', '', out, flags=re.S)
    # file:// 提示脚本已经没用了：单文件在 file:// 下本来就能跑
    out = re.sub(r'<script>\s*/\* file:// 检测.*?</script>\s*', '', out, flags=re.S)
    repl = '<script>\n' + assets_js + '\n</script>\n<script>\n' + bundle + '\n</script>'
    out = out.replace(m.group(0), repl, 1)

    open(OUT, 'w', encoding='utf-8').write(out)

    for f in (app, bundle_path):
        try:
            os.remove(f)
        except OSError:
            pass

    total = os.path.getsize(OUT)
    print('sky   %.2f MB' % (sky_n / 1048576))
    print('maki  %.2f MB' % (maki_n / 1048576))
    print('trees %.2f MB (%d 个)' % (trees_n / 1048576, len(trees)))
    print('bundle %.2f MB' % (len(bundle) / 1048576))
    print('=> %s  %.2f MB' % (os.path.basename(OUT), total / 1048576))


if __name__ == '__main__':
    main()
