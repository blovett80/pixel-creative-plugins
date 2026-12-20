import {readFileSync as read,writeFileSync as write} from 'node:fs';
const core=read('client.js','utf8');
write('sketch/PixelMedia.sketchplugin/Contents/Sketch/main.js',core+'\n'+read('sketch/command.js','utf8'));
for(const editor of ['photoshop','premiere'])write(editor+'/client.js',core);
