set -e
cd ~/pl
OUT=${1:-r396a}
python3 p3/patch3.py base2.html p3/a.html
sed -i 's/^const ASSEMBLY = \[\];$/const ASSEMBLY = []; window.__ASM = ASSEMBLY;/' p3/a.html
python3 p3/patch4.py p3/a.html p3/a4.html
python3 p3/patch5.py p3/a4.html p3/a5.html
python3 p3/patch6.py p3/a5.html p3/a6.html
python3 p3/patch7.py p3/a6.html p3/a7.html
python3 p3/patch8.py p3/a7.html p3/a8.html
python3 p3/patch9.py p3/a8.html p3/a9.html
python3 p3/patch10.py p3/a9.html p3/a10.html
python3 p3/patch11.py p3/a10.html p3/a11.html
python3 p3/patch12.py p3/a11.html p3/a12.html
python3 build.py p3/a12.html p3/$OUT.html
sed 's/checks < 6/checks < 0/' p3/$OUT.html > p3/t${OUT#r}.html
grep -c "window.__ASM" p3/a.html
