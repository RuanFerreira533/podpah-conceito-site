# uso: sh cena/r.sh h|v escala amostras arquivo
timeout 115 C:/WEB-STUDIO/CORE/blender/app/blender.exe -b --factory-startup -P C:/WEB-STUDIO/WORKSPACES/podpah-conceito/cena/estudio.py -- $1 $2 $3 C:/WEB-STUDIO/WORKSPACES/podpah-conceito/cena/saida/$4 $5 > C:/WEB-STUDIO/WORKSPACES/podpah-conceito/cena/saida/$4.log 2>&1
grep -E "^Error|Traceback|^  File|Error:|Saved" C:/WEB-STUDIO/WORKSPACES/podpah-conceito/cena/saida/$4.log
