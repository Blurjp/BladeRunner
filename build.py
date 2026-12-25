import json,base64,subprocess,os
story=[[row.split('|') for row in c.splitlines()] for c in open('story.txt').read().strip().split('\n@\n')]
a=[base64.b64encode(open(n+'.glb','rb').read()).decode() for n in 'Eli Mara Rowan Lev Jett Vale'.split()]
json.dump(dict(story=story,avatars=a),open('bundle.json','w'))
subprocess.run(['node_modules/.bin/esbuild','game.js','--bundle','--minify','--outfile=out.js'],check=True)
js=open('out.js').read().replace('</script','<\\/script')
open('D09.html','w').write(open('shell.html').read().replace('PAYLOAD',js)+'\n<!--'+open('node_modules/three/LICENSE').read()+'-->')

