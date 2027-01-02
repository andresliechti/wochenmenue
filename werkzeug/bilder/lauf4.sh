#!/bin/sh
m=-1; while :; do python3 bau4.py $1 >> lauf4_$1.txt 2>&1; n=$(ls neu4/$1_*.png | wc -l); [ "$n" = "$m" ] && break; m=$n; done; echo FERTIG >> lauf4_$1.txt
