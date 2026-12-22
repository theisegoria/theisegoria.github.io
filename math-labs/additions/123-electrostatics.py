# Addition by hand: electrostatics and magnetostatics (exec'd by build.py). Lab 3 is 3D.
add_expansion('electrostatics','Electrostatics and magnetostatics: potentials, multipoles and images','静電場と静磁場：ポテンシャル、多重極、鏡像',r"""Charges at rest make a field that is the gradient of a single number, the potential, and almost everything about that field follows from two facts. The first is Gauss's law: the flux of the field out of any closed surface is the charge inside divided by \(\varepsilon_0\), whatever the shape of the surface and wherever the charges outside it sit. The second is that away from charge the potential obeys Laplace's equation, \(\nabla^2V=0\), whose solutions are pinned down completely by their values on the boundary.

Together they turn hard problems into easy ones. A conductor is an equipotential, so a charge near a grounded sheet of metal sees exactly the field it would see if the metal were replaced by a mirror-image charge, and the induced charge on the metal can be read off from that field.

Far from any cluster of charges the potential is a series in \(1/r\) whose terms are fixed by a handful of numbers, the total charge, the dipole moment and the quadrupole moment, and the error in stopping the series falls as the next power of \(1/r\). Steady currents make a magnetic field by the same kind of law, Biot and Savart's, and far from a current loop that field has exactly the shape of a dipole's.

These experiments put each idea under your hand: a Gaussian sphere you can drag across three charges while a quadrature of the flux tracks the enclosed charge, a charge in front of a grounded plane or a conducting sphere with its images and the induced charge measured against the closed forms, and a cluster of charges in space whose equipotential surfaces swell into the shape of the leading multipole, beside a copper loop whose exact field approaches a dipole's as \(r^{-2}\).""",r"""静止した電荷は、一つの数、すなわち電位の勾配で表される場をつくります。この場の性質のほとんどは、二つの事実から導かれます。一つめはガウスの法則です。任意の閉曲面から出ていく場の流束は、面の形や外側の電荷の位置によらず、内側の電荷を \(\varepsilon_0\) で割ったものに等しくなります。二つめは、電荷のないところで電位がラプラス方程式 \(\nabla^2V=0\) を満たし、その解は境界での値によって完全に決まるということです。

この二つを合わせると、難しい問題がやさしくなります。導体は等電位なので、接地した金属板の近くの電荷が感じる場は、金属を鏡に映した電荷に置き換えたときの場とちょうど同じになり、金属上の誘導電荷もその場から読み取れます。

電荷の集まりから遠く離れたところでは、電位は \(1/r\) の級数になり、その各項は全電荷、双極子モーメント、四重極モーメントというわずかな数で決まります。級数を途中で打ち切った誤差は、次の \(1/r\) のべきで減ります。定常電流も、ビオ・サバールの法則という同じ種類の法則によって磁場をつくり、電流ループから遠く離れるとその場はちょうど双極子の形になります。

ここでの実験では、それぞれの考え方を手で動かせます。三つの電荷の上でドラッグできるガウス球と、囲まれた電荷を追いかける流束の数値積分、接地した平面または導体球の前の電荷とその鏡像、閉じた式と照らし合わせた誘導電荷、そして空間に置いた電荷の集まりの等電位面が最初に現れる多重極の形に膨らんでいく様子と、その横で正確な場が \(r^{-2}\) のように双極子の場に近づく銅線ループです。""",'physics','Vector calculus (gradient, divergence, flux integrals), electromagnetism (fields and field lines), partial differential equations (Laplace equation)','ベクトル解析（勾配、発散、流束積分）、電磁気学（場と力線）、偏微分方程式（ラプラス方程式）','MIT OpenCourseWare · 8.311 Electromagnetic Theory (Spring 2004)','https://ocw.mit.edu/courses/8-311-electromagnetic-theory-spring-2004/',[
L('estat-gauss',"1. Gauss's law and the potential",'1. ガウスの法則と電位',
 r"""Three point charges sit in the plane \(z=0\); the colors and lines are their real three-dimensional potential and field, cut by that plane. The potential is the sum of \(q_i/4\pi\varepsilon_0|\mathbf r-\mathbf r_i|\), the field is minus its gradient, and field lines cross the equipotentials at right angles.

Try: Drag the charges, the center and the rim, or press Play to grow the sphere.

The gold circle is the slice through a Gaussian sphere. Its rim is colored by the sign of \(\mathbf E\cdot\hat{\mathbf n}\): a charge outside the sphere pushes flux in on one side and out on the other, in exactly equal amounts, while a charge inside sends all of its flux out. The readout integrates \(\mathbf E\cdot\hat{\mathbf n}\) over the whole sphere numerically and compares it with the enclosed charge; the graph beside it does this for every radius, and the curve climbs in steps of \(q_i\) as the sphere swallows each charge.

The readout also averages the potential over the sphere: it equals the potential that the outside charges make at the center, plus \(q_{\rm enc}/4\pi\varepsilon_0R\), the mean value property behind Earnshaw's theorem.""",
 r"""三つの点電荷が平面 \(z=0\) にあります。色と線は、それらの本当の 3 次元の電位と場を、この平面で切ったものです。電位は \(q_i/4\pi\varepsilon_0|\mathbf r-\mathbf r_i|\) の和、場はその勾配に負号をつけたもので、力線は等電位線と直角に交わります。

試す：電荷、中心、縁をドラッグするか、再生を押して球を膨らませてください。

金色の円はガウス球の断面です。縁は \(\mathbf E\cdot\hat{\mathbf n}\) の符号で色分けしてあります。球の外の電荷は、一方の側で流束を押し込み、反対側でちょうど同じ量を押し出します。一方、内側の電荷は流束をすべて外へ送り出します。読み取り欄では \(\mathbf E\cdot\hat{\mathbf n}\) を球面全体で数値的に積分し、囲まれた電荷と比べています。横のグラフはこれをあらゆる半径について行ったもので、球が電荷を飲み込むたびに曲線は \(q_i\) ずつ階段状に上がります。

読み取り欄では球面上の電位の平均も求めています。これは外側の電荷が中心につくる電位に \(q_{\rm enc}/4\pi\varepsilon_0R\) を加えたものに等しく、アーンショーの定理の背後にある平均値の性質です。""",
 [('Gauss’s law','ガウスの法則',r"\oint_{\partial\Omega}\mathbf E\cdot d\mathbf A=\frac{q_{\rm enc}}{\varepsilon_0}"),
  ('Field from the potential','電位から求める場',r"\mathbf E=-\nabla V"),
  ('Potential','電位',r"V(\mathbf r)=\frac{1}{4\pi\varepsilon_0}\sum_i\frac{q_i}{|\mathbf r-\mathbf r_i|}"),
  ('Poisson’s equation','ポアソン方程式',r"\nabla^2V=-\frac{\rho}{\varepsilon_0}"),
  ('Average over the sphere','球面上の平均',r"\begin{aligned}&\frac{1}{4\pi R^2}\oint_{|\mathbf r-\mathbf c|=R}V\,dA\\&\quad=V_{\rm out}(\mathbf c)+\frac{q_{\rm enc}}{4\pi\varepsilon_0R}\end{aligned}")],
 r'A charge of \(2\) nC at the center of a sphere of radius \(10\) cm makes \(E=kq/R^2=(8.988\times10^9)(2\times10^{-9})/0.01=1798\) N/C on it, and the flux is \(1798\times4\pi(0.1)^2=226\ \mathrm{N\,m^2/C}=q/\varepsilon_0\). Move the charge to \(5\) cm from the center: the field on the sphere is now uneven, but the flux is still \(226\ \mathrm{N\,m^2/C}\). Move it to \(20\) cm, outside: the flux is \(0\), and the mean potential over the sphere is \(kq/d=17.98/0.2=89.9\) V, the potential the charge makes at the center.',
 r'半径 \(10\) cm の球の中心に \(2\) nC の電荷があると、球面上の場は \(E=kq/R^2=(8.988\times10^9)(2\times10^{-9})/0.01=1798\) N/C で、流束は \(1798\times4\pi(0.1)^2=226\ \mathrm{N\,m^2/C}=q/\varepsilon_0\) です。電荷を中心から \(5\) cm に動かすと、球面上の場は不均一になりますが、流束は \(226\ \mathrm{N\,m^2/C}\) のままです。\(20\) cm、つまり外側に動かすと流束は \(0\) になり、球面上の電位の平均は \(kq/d=17.98/0.2=89.9\) V で、電荷が中心につくる電位に等しくなります。',
 r"The charges are points in three dimensions and the Gaussian surface is a sphere; the figure shows only their slice by one plane, so the number of field lines drawn in the plane is not itself a measure of flux. Gauss's law gives the field directly only when symmetry makes \(E\) constant on a suitable surface (a sphere, a cylinder, a plane); here it holds but does not by itself give the field. A charge exactly on the surface contributes half its flux. Potentials are in units of \(q/4\pi\varepsilon_0a\) and lengths in \(a\).",
 r'電荷は 3 次元の点で、ガウス面は球です。図はそれを一つの平面で切った断面だけを示しているので、平面内に描いた力線の本数そのものは流束の尺度ではありません。ガウスの法則から場が直接求まるのは、対称性のために適当な面（球、円柱、平面）の上で \(E\) が一定になる場合だけです。ここでも法則は成り立ちますが、それだけで場が決まるわけではありません。面のちょうど上にある電荷は、流束の半分だけ寄与します。電位は \(q/4\pi\varepsilon_0a\)、長さは \(a\) を単位とします。',
 'Why does a charge outside a closed surface contribute no net flux, even though its field on the surface is not zero?','閉曲面の外にある電荷は、面上の場が 0 でないのに、正味の流束に寄与しないのはなぜですか？',
 r'Its field lines that enter the surface must also leave it, since they end only on charges. In terms of solid angle, the flux through a patch is \(q/4\pi\varepsilon_0\) times the solid angle it subtends, and an outside charge sees the near and far sides under the same solid angle with opposite signs.',
 r'面に入る力線は、電荷でしか終わらないので、必ず面から出ていきます。立体角で言えば、面の一部を通る流束はそれが張る立体角の \(q/4\pi\varepsilon_0\) 倍で、外の電荷からは近い側と遠い側が同じ立体角で反対の符号に見えるのです。',
 [p('q1',r'Charge \(q_1\)',r'電荷 \(q_1\)',-3,3,1,2),p('q2',r'Charge \(q_2\)',r'電荷 \(q_2\)',-3,3,1,-1),p('q3',r'Charge \(q_3\)',r'電荷 \(q_3\)',-3,3,1,1),p('R',r'Radius \(R\) of the Gaussian sphere',r'ガウス球の半径 \(R\)',0.2,2.6,0.05,1.3),p('cx',r'Center of the sphere, \(x\)',r'球の中心の \(x\)',-2.4,2.4,0.05,-0.6),p('cy',r'Center of the sphere, \(y\)',r'球の中心の \(y\)',-1.5,1.5,0.05,0.1)]),
L('estat-images','2. Boundary values and the method of images','2. 境界値問題と鏡像法',
 r"""Outside a conductor the potential solves Laplace's equation with the conductor's potential fixed on its surface, and that problem has exactly one solution. So any arrangement of charges, real or imagined, that puts the right charge in the region and the right potential on the boundary is the answer.

Try: Drag the charge.

For a charge \(q\) a height \(d\) above a grounded plane, an image \(-q\) at depth \(d\) makes every point of the plane equidistant from the two, so \(V=0\) there. For a grounded sphere of radius \(a\) and a charge at distance \(D\), the image \(q'=-qa/D\) at \(b=a^2/D\) does the same, by a property of inverse points known since Apollonius. An insulated sphere that carries no net charge needs one more image, \(+qa/D\) at its center.

The real metal carries a surface charge \(\sigma=\varepsilon_0E_n\), plotted on the right with its running integral: on the plane it adds up to \(-q\), on the grounded sphere to \(-qa/D\), on the insulated one to zero. The force on the charge is exactly the Coulomb pull of its images.""",
 r"""導体の外では、電位は導体表面の電位を固定した境界条件のもとでラプラス方程式を解き、その解はただ一つです。したがって、領域の中に正しい電荷を置き、境界で正しい電位を与える電荷の配置なら、本物でも想像上のものでも、それが答えになります。

試す：電荷をドラッグしてください。

接地した平面の上、高さ \(d\) にある電荷 \(q\) に対しては、深さ \(d\) に鏡像 \(-q\) を置くと、平面上のどの点も二つの電荷から等距離になり、そこで \(V=0\) となります。半径 \(a\) の接地した球と距離 \(D\) にある電荷に対しては、\(b=a^2/D\) にある鏡像 \(q'=-qa/D\) が同じ働きをします。これはアポロニウス以来知られている反転点の性質によります。正味の電荷をもたない絶縁された球では、中心にもう一つの鏡像 \(+qa/D\) が必要です。

本物の金属には表面電荷 \(\sigma=\varepsilon_0E_n\) が現れ、右にその値と積分を示しています。合計は平面では \(-q\)、接地した球では \(-qa/D\)、絶縁された球では 0 になります。電荷にはたらく力は、ちょうど鏡像からのクーロン引力です。""",
 [('Charge and image','電荷と鏡像',r"V=\frac{1}{4\pi\varepsilon_0}\Bigl(\frac{q}{|\mathbf r-\mathbf r_q|}-\frac{q}{|\mathbf r-\mathbf r_q^{*}|}\Bigr)"),
  ('Charge on the plane','平面上の電荷',r"\begin{aligned}\sigma&=-\varepsilon_0\frac{\partial V}{\partial n}\\&=-\frac{qd}{2\pi(\rho^2+d^2)^{3/2}}\end{aligned}"),
  ('Image in a sphere','球の鏡像',r"q'=-\frac{qa}{D},\quad b=\frac{a^2}{D}"),
  ('Charge on the sphere','球面上の電荷',r"\sigma_{\rm sphere}=-\frac{q\,(D^2-a^2)}{4\pi a\,(a^2+D^2-2aD\cos\theta)^{3/2}}")],
 r'A charge of \(1\) nC sits \(1\) cm above a grounded plane. The image is \(-1\) nC at \(1\) cm below, so the charge is pulled down with \(F=kq^2/(2d)^2=(8.988\times10^9)(10^{-18})/(4\times10^{-4})=2.25\times10^{-5}\) N. Directly below, \(\sigma=-q/2\pi d^2=-1.59\ \mu\mathrm C/\mathrm m^2\). Half of the induced charge lies within \(\rho=\sqrt3\,d=1.73\) cm of that point, since \(1-d/\sqrt{\rho^2+d^2}=\tfrac12\) there. For a sphere of radius \(a\) and \(D=2a\) the image is \(-q/2\) at \(a/2\), and the attraction is \(q(q/2)/(1.5a)^2=0.222\,q^2/4\pi\varepsilon_0a^2\).',
 r'接地した平面の上 \(1\) cm に \(1\) nC の電荷があります。鏡像は下 \(1\) cm にある \(-1\) nC なので、電荷は \(F=kq^2/(2d)^2=(8.988\times10^9)(10^{-18})/(4\times10^{-4})=2.25\times10^{-5}\) N で下に引かれます。真下では \(\sigma=-q/2\pi d^2=-1.59\ \mu\mathrm C/\mathrm m^2\) です。誘導電荷の半分はその点から \(\rho=\sqrt3\,d=1.73\) cm 以内にあります。そこで \(1-d/\sqrt{\rho^2+d^2}=\tfrac12\) となるからです。半径 \(a\) の球で \(D=2a\) なら、鏡像は \(a/2\) にある \(-q/2\) で、引力は \(q(q/2)/(1.5a)^2=0.222\,q^2/4\pi\varepsilon_0a^2\) です。',
 r"The image charges are not physically there, and the image potential is valid only in the region outside the conductor; inside the metal the potential is constant and the field is zero. Images work only for special shapes (planes, spheres, cylinders, and some wedges); a general conductor needs a numerical solution of Laplace's equation, as in the potential-fields experiment of the partial differential equations page. Units here: lengths in \(a\), potential in \(q_0/4\pi\varepsilon_0a\), \(\sigma\) in \(q_0/a^2\).",
 r'鏡像電荷は実際には存在せず、鏡像による電位が正しいのは導体の外側の領域だけです。金属の中では電位は一定で、場は 0 です。鏡像が使えるのは特別な形（平面、球、円柱、いくつかのくさび形）に限られ、一般の導体にはラプラス方程式の数値解が必要です。偏微分方程式のページのポテンシャル場の実験がその例です。ここでの単位は、長さが \(a\)、電位が \(q_0/4\pi\varepsilon_0a\)、\(\sigma\) が \(q_0/a^2\) です。',
 'Why does the grounded sphere collect only the charge -qa/D, while the grounded plane collects all of -q?','接地した平面には -q がすべて誘導されるのに、接地した球には -qa/D しか誘導されないのはなぜですか？',
 r'Every field line from the charge must end somewhere. An infinite plane intercepts all of them. A sphere subtends only part of the sky as seen from the charge, and the rest of the lines run off to infinity; by Gauss the charge on the sphere equals the image inside it, \(-qa/D\), which tends to \(-q\) as the charge approaches the surface and the sphere looks like a plane.',
 r'電荷から出た力線はどこかで終わらなければなりません。無限に広い平面はそのすべてを受け止めます。球は電荷から見て空の一部しか占めず、残りの力線は無限遠へ逃げます。ガウスの法則により球の電荷は内部の鏡像 \(-qa/D\) に等しく、電荷が表面に近づいて球が平面のように見えると、これは \(-q\) に近づきます。',
 [c('mode','Conductor','導体',0,2,1,0,[['Grounded plane','接地した平面'],['Grounded sphere','接地した球'],['Insulated sphere','絶縁された球']]),p('q',r'Charge \(q\)',r'電荷 \(q\)',0.5,3,0.5,1),p('s','Distance from the surface','表面からの距離',0.1,2.5,0.05,0.8)]),
L('estat-multipoles','3. Multipoles in space, and the current loop as a dipole','3. 空間の多重極と、双極子としての電流ループ',
 r"""Seen from far away a cluster of charges is a series: the total charge \(q\) makes a \(1/r\) potential, the dipole moment \(\mathbf p\) a \(1/r^2\) one with a \(\cos\theta\) pattern, the quadrupole tensor \(Q_{jk}\) a \(1/r^3\) one with the four-lobed patterns of \(\ell=2\). Each term is the next order of the Taylor expansion of \(1/|\mathbf r-\mathbf r_i|\).

Try: Choose a source and drag the probe outward until the surfaces take the shape of a single multipole.

The scene draws a real cluster and the two equipotential surfaces through the gold probe point: near the charges they wrap the individual beads, and as you drag the probe outward they swell into the shape of the first term that does not vanish. The graph beside it measures the same thing along the ray through the probe: after each term is kept, the error falls as the next power of \(1/r\) that the cluster actually has, and a missing term makes the slopes skip a step.

Choose the current loop and the same story is told by magnetostatics: the exact Biot–Savart field of a copper loop, whose field lines all link the wire, becomes the field of a point dipole \(m=I\pi a^2\), with the relative difference falling as \(r^{-2}\).""",
 r"""遠くから見ると、電荷の集まりは級数になります。全電荷 \(q\) は \(1/r\) の電位を、双極子モーメント \(\mathbf p\) は \(\cos\theta\) の模様をもつ \(1/r^2\) の電位を、四重極テンソル \(Q_{jk}\) は \(\ell=2\) の四つの房の模様をもつ \(1/r^3\) の電位をつくります。各項は \(1/|\mathbf r-\mathbf r_i|\) のテイラー展開の次の次数です。

試す：源を選び、プローブを外へドラッグして、等電位面が一つの多重極の形になるところまで動かしてください。

図には本物の電荷の集まりと、金色のプローブ点を通る二つの等電位面を描いています。電荷の近くでは面は一つ一つの玉を包みますが、プローブを外へドラッグすると、0 にならない最初の項の形に膨らんでいきます。横のグラフは、同じことをプローブを通る半直線に沿って測ったものです。各項まで残したあとの誤差は、その集まりが実際にもつ次の \(1/r\) のべきで減り、欠けている項があると傾きは一段飛びます。

電流ループを選ぶと、静磁気学が同じ話を語ります。銅線ループの正確なビオ・サバールの場は、力線がすべて導線と鎖のようにつながっていますが、点双極子 \(m=I\pi a^2\) の場になり、その相対差は \(r^{-2}\) のように減ります。""",
 [('Multipole series','多重極展開',r"V=\frac{1}{4\pi\varepsilon_0}\Bigl(\frac{q}{r}+\frac{\mathbf p\cdot\hat{\mathbf r}}{r^2}+\frac{\hat r_jQ_{jk}\hat r_k}{2r^3}+\cdots\Bigr)"),
  ('Dipole and quadrupole','双極子と四重極',r"\begin{aligned}\mathbf p&=\sum_iq_i\mathbf r_i\\Q_{jk}&=\sum_iq_i\bigl(3x_jx_k-r_i^2\delta_{jk}\bigr)\end{aligned}"),
  ('Current loop, far away','遠くから見た電流ループ',r"\begin{aligned}\mathbf B&=\frac{\mu_0I}{4\pi}\oint\frac{d\boldsymbol\ell\times(\mathbf r-\mathbf r')}{|\mathbf r-\mathbf r'|^3}\\&\to\ \frac{\mu_0}{4\pi}\,\frac{3(\mathbf m\cdot\hat{\mathbf r})\hat{\mathbf r}-\mathbf m}{r^3}\end{aligned}"),
  ('Moment of the loop','ループのモーメント',r"m=I\pi a^2")],
 r'The linear quadrupole \(+q\) at \(z=\pm0.6a\), \(-2q\) at the origin has \(q=0\), \(\mathbf p=0\) and \(Q_{zz}=2q(2\times0.36a^2)=1.44\,qa^2\). On the axis at \(r=5a\) the quadrupole term gives \(1.44/(2\times125)=0.00576\) and the exact potential is \(1/4.4+1/5.6-2/5=0.005844\), in units of \(q/4\pi\varepsilon_0a\); the difference \(8.4\times10^{-5}\) is the next surviving term, \(2(0.6)^4/5^5=8.3\times10^{-5}\), which falls as \(r^{-5}\). For the loop on its axis, the exact field is \(\mu_0Ia^2/2(a^2+z^2)^{3/2}\) and the dipole field \(\mu_0Ia^2/2z^3\): at \(z=3a\) the dipole formula is \(17\%\) high, at \(z=10a\) only \(1.5\%\).',
 r'線形四重極（\(z=\pm0.6a\) に \(+q\)、原点に \(-2q\)）は \(q=0\)、\(\mathbf p=0\)、\(Q_{zz}=2q(2\times0.36a^2)=1.44\,qa^2\) です。軸上 \(r=5a\) では、四重極の項は \(1.44/(2\times125)=0.00576\)、正確な電位は \(1/4.4+1/5.6-2/5=0.005844\) です（単位 \(q/4\pi\varepsilon_0a\)）。差 \(8.4\times10^{-5}\) は次に残る項 \(2(0.6)^4/5^5=8.3\times10^{-5}\) で、\(r^{-5}\) のように減ります。ループの軸上では、正確な場は \(\mu_0Ia^2/2(a^2+z^2)^{3/2}\)、双極子の場は \(\mu_0Ia^2/2z^3\) です。\(z=3a\) では双極子の式は \(17\%\) 大きく、\(z=10a\) ではわずか \(1.5\%\) です。',
 r'The moments are taken about the center of the figure. Only the first non-vanishing moment is independent of that choice: for a cluster with net charge, the dipole moment changes when the origin moves, and so do the higher ones. The series converges only outside the smallest sphere about the origin that holds every charge. The equipotential surfaces are computed on a grid by marching tetrahedra, so their finest wrinkles near the beads are approximate; the field lines of the loop are integrated from the closed form of its field in complete elliptic integrals.',
 r'モーメントは図の中心のまわりでとっています。原点のとり方によらないのは、0 にならない最初のモーメントだけです。正味の電荷をもつ集まりでは、原点を動かすと双極子モーメントも変わり、それより高いものも変わります。級数が収束するのは、原点を中心としてすべての電荷を含む最小の球の外側だけです。等電位面は格子の上でマーチング・テトラヘドラ法によって計算しているので、玉の近くの細かいしわは近似です。ループの力線は、完全楕円積分で表した場の閉じた式から積分しています。',
 'Why does the error after the dipole term fall as r to the minus 4, not minus 3, for a pair of equal and opposite charges?','大きさが等しく符号が逆の電荷の対では、双極子の項までの誤差が r のマイナス 3 乗ではなくマイナス 4 乗で減るのはなぜですか？',
 r'The \(r^{-3}\) term is the quadrupole, and a symmetric pair has none: reflecting it through its center turns it into minus itself, so every even moment vanishes. The first term left after the dipole is the octupole, \(\ell=3\), which falls as \(r^{-4}\).',
 r'\(r^{-3}\) の項は四重極で、対称な対にはそれがありません。中心について反転すると対は符号が逆の自分自身になるので、偶数次のモーメントはすべて消えます。双極子のあとに残る最初の項は八重極 \(\ell=3\) で、\(r^{-4}\) のように減ります。',
 [c('cfg','Source','源',0,4,1,0,[['Net charge','正味の電荷'],['Dipole','双極子'],['Linear quadrupole','線形四重極'],['Square quadrupole','正方形の四重極'],['Current loop','電流ループ']]),p('r',r'Probe distance \(r/a\)',r'プローブの距離 \(r/a\)',1.5,8,0.1,2),p('th',r'Probe polar angle \(\theta\) (°)',r'プローブの極角 \(\theta\)（°）',0,180,1,55),p('ph',r'Probe azimuth \(\varphi\) (°)',r'プローブの方位角 \(\varphi\)（°）',0,355,5,35)])])
