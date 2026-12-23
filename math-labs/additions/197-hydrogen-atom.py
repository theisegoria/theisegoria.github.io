# Addition by hand: the hydrogen atom, the Schrödinger equation in three dimensions (exec'd by build.py). Lab 3 is 3D.
add_expansion('hydrogen-atom','The hydrogen atom: the Schrödinger equation in three dimensions','水素原子：三次元のシュレーディンガー方程式',
 r"""Hydrogen is the one real atom whose Schrödinger equation can be solved exactly, and almost everything in chemistry is read against its answer. One electron moves in the Coulomb field of one proton, \(V=-e^2/4\pi\varepsilon_0r\). Because the force is central, the wavefunction separates into a radial part and a spherical harmonic, \(\psi_{nlm}=R_{nl}(r)Y_l^m(\theta,\varphi)\), and the whole three-dimensional problem collapses to a one-dimensional equation for \(u=rR\) in an effective potential that adds the centrifugal barrier \(\hbar^2l(l+1)/2m_er^2\) to the Coulomb well.

Demanding that \(u\) vanish at the nucleus and decay at infinity allows only the energies \(E_n=-13.606\ \mathrm{eV}/n^2\), exactly Bohr's levels, and here the surprise appears: the energy depends on \(n\) alone, so the \(n^2\) states with \(l=0,\dots,n-1\) are degenerate, a coincidence peculiar to the \(1/r\) potential and tied to the closed elliptical orbits of classical Kepler motion.

These experiments integrate the radial equation until the allowed energies announce themselves, break the degeneracy with a small extra force and watch the orbits begin to precess, and build the electron cloud one simulated measurement at a time, counting its nodes.""",
 r"""水素は、シュレーディンガー方程式を厳密に解ける唯一の実在の原子であり、化学のほとんどすべてはその答えを基準に読み解かれます。1 個の電子が 1 個の陽子のクーロン場 \(V=-e^2/4\pi\varepsilon_0r\) の中を運動します。力が中心力なので、波動関数は動径部分と球面調和関数に分離し、\(\psi_{nlm}=R_{nl}(r)Y_l^m(\theta,\varphi)\) となります。三次元の問題全体が、クーロンの井戸に遠心力の障壁 \(\hbar^2l(l+1)/2m_er^2\) を加えた有効ポテンシャルの中での、\(u=rR\) についての一次元の方程式に帰着します。

\(u\) が原子核で 0 になり、無限遠で減衰することを要求すると、許されるエネルギーは \(E_n=-13.606\ \mathrm{eV}/n^2\) だけになり、ボーアの準位とぴったり一致します。ここで驚くべきことが起こります。エネルギーは \(n\) だけで決まるので、\(l=0,\dots,n-1\) の \(n^2\) 個の状態が縮退するのです。これは \(1/r\) のポテンシャルに特有の偶然で、古典的なケプラー運動の楕円軌道が閉じることと結びついています。

ここでの実験では、許されるエネルギーが自ら姿を現すまで動径方程式を積分し、小さな余分の力で縮退を破って軌道が歳差運動を始めるのを観察し、測定を 1 回ずつ模擬して電子の雲を組み上げ、その節を数えます。""",
 'physics','Quantum mechanics in one dimension, angular momentum and spherical harmonics, separation of variables','一次元の量子力学、角運動量と球面調和関数、変数分離',
 'B. Zwiebach · Quantum Physics I (MIT OpenCourseWare 8.04, Spring 2016)','https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/',[
L('hatom-radial','1. The radial equation: shooting for the allowed energies','1. 動径方程式：許されるエネルギーを撃ち当てる',
 r"""Write \(\psi=\dfrac{u(r)}{r}Y_l^m(\theta,\varphi)\) and the angular part of the Laplacian turns into the number \(-l(l+1)\), leaving one ordinary differential equation for \(u\) with an effective potential: the Coulomb attraction plus a centrifugal term that keeps an electron with angular momentum away from the nucleus. In atomic units, lengths in Bohr radii \(a_0=0.0529\) nm and energies in hartrees (27.211 eV), it reads \(u''=\bigl[l(l+1)/r^2-2/r-2E\bigr]u\).

Try: Drag the gold point to change the trial energy and watch the tail of the orange curve flip from one side to the other.

Near the nucleus the regular solution starts like \(r^{l+1}\). For any trial energy one can integrate outward from there, and that is what the orange curve shows as you drag the gold point. Between the turning points, where \(E>V_{\rm eff}\), the solution oscillates; beyond the outer one it is a mixture of a decaying and a growing exponential, and almost always the growing one wins and the curve shoots off to plus or minus infinity. Only at special energies does the growing part vanish exactly. Those are the bound states.

Raise the energy slowly and you see the mechanism of quantization: the tail flips from one side to the other each time the energy passes an allowed value, and at the same moment one more node squeezes in. The state with \(k\) radial nodes sits at flip number \(k+1\), and its principal quantum number is \(n=k+l+1\). The panel beside it shows the probability density in \(r\) for the exact state, with its turning points and mean radius.""",
 r"""\(\psi=\dfrac{u(r)}{r}Y_l^m(\theta,\varphi)\) と書くと、ラプラシアンの角度部分は数 \(-l(l+1)\) に変わり、有効ポテンシャルをもつ \(u\) についての常微分方程式が 1 つ残ります。有効ポテンシャルは、クーロン引力に、角運動量をもつ電子を原子核から遠ざける遠心力の項を加えたものです。長さをボーア半径 \(a_0=0.0529\) nm、エネルギーをハートリー（27.211 eV）で測る原子単位では、方程式は \(u''=\bigl[l(l+1)/r^2-2/r-2E\bigr]u\) です。

試す：金色の点をドラッグして試しのエネルギーを変え、オレンジの曲線の尾が一方の側から他方へ反転する様子を見てください。

原子核の近くでは、正則な解は \(r^{l+1}\) のように始まります。どんな試しのエネルギーに対しても、そこから外へ積分できます。金色の点をドラッグすると、オレンジの曲線がその結果を示します。\(E>V_{\rm eff}\) となる折り返し点の間では、解は振動します。外側の折り返し点の先では、解は減衰する指数関数と増大する指数関数の混合で、ほとんどの場合は増大する方が勝ち、曲線はプラスかマイナスの無限大へ飛んでいきます。増大する部分がちょうど消えるのは、特別なエネルギーのときだけです。それが束縛状態です。

エネルギーをゆっくり上げると、量子化の仕組みが見えます。エネルギーが許される値を通過するたびに尾が反対側へ反転し、同時に節が 1 つ入り込みます。動径方向の節を \(k\) 個もつ状態は \(k+1\) 番目の反転で現れ、その主量子数は \(n=k+l+1\) です。横の図は、厳密な状態の \(r\) についての確率密度を、折り返し点と平均半径とともに示しています。""",
 [('Radial equation','動径方程式',r"u''(r)=\Bigl[\frac{l(l+1)}{r^2}-\frac{2}{r}-2E\Bigr]u(r)"),
  ('Near the nucleus','原子核の近く',r"u\sim r^{l+1}\quad(r\to0)"),
  ('Allowed energies','許されるエネルギー',r"\begin{aligned}E_n&=-\frac{1}{2n^2}\,E_h\\&=-\frac{13.606\ \mathrm{eV}}{n^2}\end{aligned}"),
  ('Mean radius','平均半径',r"\langle r\rangle_{nl}=\frac{3n^2-l(l+1)}{2}\,a_0")],
 r"Take \(l=1\). The effective potential \(-1/r+1/r^2\) is lowest at \(r=2a_0\), where it equals \(-\tfrac14\) hartree, \(-6.80\) eV, so no \(p\) state can lie below that. At the trial energy \(-3.60\) eV the solution has no node and its tail runs off upward; at \(-3.00\) eV a node has appeared and the tail runs off downward; in between, at \(-3.40\) eV, it decays, the \(2p\) state with \(n=0+1+1=2\). Its classical turning points solve \(-1/r+1/r^2=-1/8\), giving \(r=4\mp2\sqrt2\), that is \(1.17\) and \(6.83\ a_0\), and its mean radius is \((12-2)/2=5\ a_0=0.265\) nm. Its radial density \(r^2R_{21}^2=r^4e^{-r}/24\) peaks at \(r=4a_0\), the radius of Bohr's second orbit.",
 r"\(l=1\) をとります。有効ポテンシャル \(-1/r+1/r^2\) は \(r=2a_0\) で最小となり、その値は \(-\tfrac14\) ハートリー、つまり \(-6.80\) eV なので、\(p\) 状態はそれより下にはありえません。試しのエネルギー \(-3.60\) eV では解に節はなく、尾は上へ飛んでいきます。\(-3.00\) eV では節が 1 つ現れ、尾は下へ飛んでいきます。その間の \(-3.40\) eV では減衰し、\(n=0+1+1=2\) の \(2p\) 状態になります。古典的な折り返し点は \(-1/r+1/r^2=-1/8\) の解で、\(r=4\mp2\sqrt2\)、つまり \(1.17\) と \(6.83\ a_0\) です。平均半径は \((12-2)/2=5\ a_0=0.265\) nm です。動径密度 \(r^2R_{21}^2=r^4e^{-r}/24\) は \(r=4a_0\) で最大となり、これはボーアの第 2 軌道の半径です。",
 r"The nucleus is treated as infinitely heavy and point-like, and spin and relativity are left out; with the reduced mass the levels shrink by the factor \(m_p/(m_p+m_e)\), 0.054 percent. The outward integration uses Numerov's method on a finite grid, so a trial energy within a few millielectronvolts of a level still shows a small growing tail at the far edge; the slider snaps to the exact level when it lands on it.",
 r"原子核は無限に重い点として扱い、スピンと相対論は省いています。換算質量を使うと、準位は因子 \(m_p/(m_p+m_e)\) だけ、つまり 0.054 パーセント縮みます。外向きの積分は有限の格子の上でヌメロフ法を使っているので、準位から数ミリ電子ボルト以内の試しのエネルギーでも、右端で増大する尾が少し見えます。スライダーが準位の上にくると、厳密な準位に合わせます。",
 'Why does the solution blow up at most energies?','ほとんどのエネルギーで解が発散するのはなぜですか？',
 r"Beyond the outer turning point the equation has one decaying and one growing exponential solution, and a solution chosen to be regular at the nucleus generally contains some of the growing one. Only at the allowed energies is that amount exactly zero.",
 r"外側の折り返し点の先では、方程式には減衰する指数関数解と増大する指数関数解が 1 つずつあり、原子核で正則になるように選んだ解は、一般に増大する解を少し含みます。その量がちょうど 0 になるのは、許されるエネルギーのときだけです。",
 [p('n',r'Principal quantum number \(n\)',r'主量子数 \(n\)',1,5,1,2),p('l',r'Orbital quantum number \(l\)',r'方位量子数 \(l\)',0,4,1,1),p('E',r'Trial energy \(E\) (eV)',r'試しのエネルギー \(E\)（eV）',-15,-0.3,0.01,-3)]),
L('hatom-degeneracy','2. Accidental degeneracy and how a perturbation lifts it','2. 偶然縮退と、摂動によるその解け方',
 r"""Rotational symmetry alone guarantees that the \(2l+1\) states with different \(m\) share an energy. Hydrogen does much more: \(2s\) and \(2p\) are degenerate, and so are \(3s\), \(3p\) and \(3d\), so a level \(n\) holds \(n^2\) states, \(2n^2\) with spin. Nothing about rotations explains that.

Try: Drag the gold level to choose \(n\) and \(l\), and press Play to follow the electron round its orbit.

The reason is a second conserved vector special to the \(1/r\) force, the Runge–Lenz vector \(\mathbf A=\mathbf p\times\mathbf L-m_ee^2\hat{\mathbf r}/4\pi\varepsilon_0\), which points at the perihelion of a classical Kepler ellipse and is constant because that ellipse never turns. Together \(\mathbf L\) and \(\mathbf A\) generate rotations in four dimensions, and Pauli used exactly this to derive the hydrogen spectrum in 1926, before the Schrödinger equation had been solved for it.

The degeneracy is therefore fragile: any change to the potential that spoils the \(1/r\) law spoils \(\mathbf A\), the orbits stop closing, and the levels of one \(n\) separate. The figure adds a term \(\beta/r^2\) (in atomic units), which keeps the problem exactly solvable: the centrifugal term becomes \(l'(l'+1)/2r^2\) with \(l'(l'+1)=l(l+1)+2\beta\), every level moves to \(E=-1/2(n-\delta_l)^2\), and the shift \(\delta_l\), the quantum defect, is largest for small \(l\).

In alkali atoms the inner electrons create just such an extra short-range attraction for a valence electron that penetrates them, which is why sodium's \(3s\) lies far below its \(3p\) and why the alkali spectra follow the Rydberg formula with \(n\) replaced by \(n-\delta_l\). On the right the same \(\beta\) acting on the classical orbit makes the perihelion advance by \(2\pi\bigl(\tfrac{l+1/2}{l'+1/2}-1\bigr)\) on each radial oscillation.""",
 r"""回転対称性だけでも、\(m\) の異なる \(2l+1\) 個の状態が同じエネルギーをもつことは保証されます。水素ではそれ以上のことが起こります。\(2s\) と \(2p\) が縮退し、\(3s\)、\(3p\)、\(3d\) も縮退していて、準位 \(n\) には \(n^2\) 個、スピンを含めると \(2n^2\) 個の状態があります。これは回転では説明できません。

試す：金色の準位をドラッグして \(n\) と \(l\) を選び、再生を押して電子が軌道を回る様子を追ってください。

理由は \(1/r\) の力に特有の 2 つ目の保存ベクトル、ルンゲ・レンツベクトル \(\mathbf A=\mathbf p\times\mathbf L-m_ee^2\hat{\mathbf r}/4\pi\varepsilon_0\) にあります。これは古典的なケプラー楕円の近日点を指し、その楕円が決して回らないので一定です。\(\mathbf L\) と \(\mathbf A\) を合わせると四次元の回転を生成し、パウリは 1926 年、水素についてシュレーディンガー方程式が解かれる前に、まさにこれを使って水素のスペクトルを導きました。

したがって、この縮退はもろいものです。\(1/r\) の法則を損なうポテンシャルの変化はどれも \(\mathbf A\) を損ない、軌道は閉じなくなり、同じ \(n\) の準位は分かれます。図では、問題を厳密に解けるまま保つ項 \(\beta/r^2\)（原子単位）を加えています。遠心力の項は \(l'(l'+1)=l(l+1)+2\beta\) として \(l'(l'+1)/2r^2\) となり、すべての準位は \(E=-1/2(n-\delta_l)^2\) へ移ります。そのずれ \(\delta_l\) が量子欠損で、\(l\) が小さいほど大きくなります。

アルカリ原子では、内殻電子が、その内側まで入り込む価電子に対して、まさにこのような近距離の余分な引力を生みます。ナトリウムの \(3s\) が \(3p\) よりずっと低い理由、そしてアルカリのスペクトルが \(n\) を \(n-\delta_l\) に置き換えたリュードベリの公式に従う理由はここにあります。右の図では、同じ \(\beta\) が古典軌道に働き、動径方向の振動 1 回ごとに近日点を \(2\pi\bigl(\tfrac{l+1/2}{l'+1/2}-1\bigr)\) だけ進めます。""",
 [('Potential','ポテンシャル',r"V(r)=-\frac{1}{r}+\frac{\beta}{r^2}"),
  ('Shifted angular momentum','ずれた角運動量',r"l'(l'+1)=l(l+1)+2\beta"),
  ('Energy levels','エネルギー準位',r"E_{nl}=-\frac{1}{2\,(n-\delta_l)^2}"),
  ('Quantum defect','量子欠損',r"\delta_l=l+\tfrac12-\sqrt{(l+\tfrac12)^2+2\beta}"),
  ('Advance of the perihelion','近日点の移動',r"\Delta\varphi=2\pi\Bigl(\frac{l+\frac12}{l'+\frac12}-1\Bigr)")],
 r"With \(\beta=-0.05\) the quantum defects are \(\delta_s=0.5-\sqrt{0.15}=0.1127\), \(\delta_p=1.5-\sqrt{2.15}=0.0337\) and \(\delta_d=2.5-\sqrt{6.15}=0.0201\). The \(n=3\) level of hydrogen, \(-1.512\) eV, splits into \(3s\) at \(-13.606/2.8873^2=-1.632\) eV, \(3p\) at \(-1.546\) eV and \(3d\) at \(-1.532\) eV: the \(s\) state, whose orbit is the most eccentric and dives closest to the nucleus, moves by 120 meV and the \(d\) state by only 20. The classical \(3s\) orbit (eccentricity 0.991) now turns its perihelion by \(2\pi(0.5/0.3873-1)\), that is \(104.8^\circ\), on every pass, and the \(3p\) orbit by \(8.3^\circ\).",
 r"\(\beta=-0.05\) のとき、量子欠損は \(\delta_s=0.5-\sqrt{0.15}=0.1127\)、\(\delta_p=1.5-\sqrt{2.15}=0.0337\)、\(\delta_d=2.5-\sqrt{6.15}=0.0201\) です。水素の \(n=3\) の準位 \(-1.512\) eV は、\(-13.606/2.8873^2=-1.632\) eV の \(3s\)、\(-1.546\) eV の \(3p\)、\(-1.532\) eV の \(3d\) に分かれます。軌道の離心率が最も大きく、原子核に最も近づく \(s\) 状態は 120 meV ずれ、\(d\) 状態は 20 meV しかずれません。古典的な \(3s\) 軌道（離心率 0.991）は、1 周ごとに近日点を \(2\pi(0.5/0.3873-1)\)、つまり \(104.8^\circ\) 回し、\(3p\) 軌道は \(8.3^\circ\) 回します。",
 r"The \(\beta/r^2\) term is a model of core penetration chosen because it can be solved exactly, not a fit to any atom; real quantum defects come from the detailed field inside the core. The classical orbits use the semiclassical angular momentum \((l+\tfrac12)\hbar\) and are drawn in atomic units; they illustrate the correspondence and are not paths the electron follows. Hydrogen's own small splittings (fine structure, the Lamb shift) are not shown.",
 r"\(\beta/r^2\) の項は、厳密に解けるという理由で選んだ内殻への侵入のモデルで、特定の原子に合わせたものではありません。実際の量子欠損は、内殻の内側の詳しい場から生じます。古典軌道には半古典的な角運動量 \((l+\tfrac12)\hbar\) を使い、原子単位で描いています。対応関係を示すためのもので、電子がたどる経路ではありません。水素自身の小さな分裂（微細構造、ラムシフト）は示していません。",
 'How many states share the energy of the hydrogen level n = 4, counting spin?','スピンを含めると、水素の n = 4 の準位と同じエネルギーをもつ状態はいくつありますか？',
 r"\(2n^2=32\): the orbital states \(l=0,1,2,3\) contribute \(1+3+5+7=16\), and each has two spin states.",
 r"\(2n^2=32\) 個です。軌道の状態 \(l=0,1,2,3\) が \(1+3+5+7=16\) 個あり、それぞれにスピンの状態が 2 つあります。",
 [p('n',r'Principal quantum number \(n\)',r'主量子数 \(n\)',1,6,1,3),p('l',r'Orbital quantum number \(l\)',r'方位量子数 \(l\)',0,5,1,0),p('beta',r'Extra term \(\beta\) (atomic units)',r'追加の項 \(\beta\)（原子単位）',-0.12,0.3,0.005,-0.05)]),
L('hatom-cloud','3. The electron cloud, one measurement at a time','3. 1 回ずつの測定で組み上げる電子の雲',
 r"""The wavefunction does not say where the electron is; it says how often each place turns up if the same state is prepared and measured again and again. This experiment does that. Each dot is one simulated position measurement, drawn at random with probability density \(|\psi_{nlm}|^2\): the distance from the radial distribution \(P(r)=r^2R_{nl}^2\), the direction from the square of the real spherical harmonic.

Try: Increase \(N\) and watch the histogram settle onto the curve.

With a few hundred dots the cloud is ragged; with a few thousand its shape is unmistakable, and the regions where no dot ever lands are the nodes. There are two kinds. The radial factor \(R_{nl}\) vanishes on \(n-l-1\) spheres; the angular factor vanishes on \(l\) surfaces through the nucleus, planes for the factors \(\cos m\varphi\) and \(\sin m\varphi\) and cones for the zeros of the associated Legendre function. Together there are always \(n-1\), the three-dimensional version of the rule that the \(k\)-th state of a string has \(k-1\) nodes.

The colors show the sign of \(\psi\), which flips across each node and is what bonding and selection rules care about, although no single measurement can see it. The gold sphere is a question you can ask of the data: what fraction of the measurements fell within radius \(R\)? Its exact answer is the shaded area under \(P(r)\), \(\int_0^RP(r)\,dr\), and the measured fraction scatters about it with standard deviation \(\sqrt{P(1-P)/N}\).""",
 r"""波動関数は電子がどこにいるかを語るのではなく、同じ状態を何度も準備して測定したとき、それぞれの場所がどれくらいの頻度で現れるかを語ります。この実験はそれを行います。各点は模擬した 1 回の位置の測定で、確率密度 \(|\psi_{nlm}|^2\) に従って無作為に選ばれます。距離は動径分布 \(P(r)=r^2R_{nl}^2\) から、方向は実の球面調和関数の 2 乗から選びます。

試す：\(N\) を増やし、ヒストグラムが曲線に落ち着く様子を見てください。

数百個の点では雲はまだ粗く、数千個になると形ははっきりします。点が決して落ちない領域が節です。節には二種類あります。動径因子 \(R_{nl}\) は \(n-l-1\) 個の球面で 0 になり、角度因子は原子核を通る \(l\) 個の面で 0 になります。因子 \(\cos m\varphi\) と \(\sin m\varphi\) からは平面が、ルジャンドル陪関数の零点からは円錐が生じます。合わせると常に \(n-1\) 個で、弦の \(k\) 番目の状態が \(k-1\) 個の節をもつという規則の三次元版です。

色は \(\psi\) の符号を表します。符号は節を越えるたびに反転し、化学結合や選択則に効いてくるのはこの符号ですが、1 回の測定でそれを見ることはできません。金色の球は、データに対して投げかけられる問いです。測定のうち、半径 \(R\) の内側に落ちたのはどれだけの割合でしょうか。厳密な答えは \(P(r)\) の下の塗った面積 \(\int_0^RP(r)\,dr\) で、測定された割合は標準偏差 \(\sqrt{P(1-P)/N}\) でそのまわりにばらつきます。""",
 [('Probability of a dot','点が現れる確率',r"\begin{aligned}dP&=|\psi_{nlm}|^2\,d^3r\\&=\underbrace{r^2R_{nl}(r)^2\,dr}_{P(r)\,dr}\;\underbrace{|Y_{lm}(\theta,\varphi)|^2\,d\Omega}_{\text{direction}}\end{aligned}"),
  ('Share inside radius R','半径 R の内側の割合',r"P(r<R)=\int_0^R r^2R_{nl}^2\,dr"),
  ('Number of nodes','節の数',r"\begin{aligned}\#\text{nodes}&=\underbrace{(n-l-1)}_{\text{spheres}}+\underbrace{l}_{\text{planes, cones}}\\&=n-1\end{aligned}")],
 r"For \(1s\), \(P(r)=4r^2e^{-2r}\) and \(P(r<R)=1-e^{-2R}(1+2R+2R^2)\), so the electron is found inside one Bohr radius only \(1-5e^{-2}=32.3\) percent of the time. For \(2p\), \(P(r)=r^4e^{-r}/24\) and \(P(r<5a_0)=1-e^{-5}(1+5+\tfrac{25}{2}+\tfrac{125}{6}+\tfrac{625}{24})=0.5595\); with \(N=2000\) dots the measured fraction should fall within about \(\sqrt{0.56\times0.44/2000}=0.011\) of that. The \(3p_z\) state has one radial node, at \(r=6a_0\) where \(L_1^3(2r/3)=4-2r/3\) vanishes, and one angular node, the plane \(z=0\).",
 r"\(1s\) では \(P(r)=4r^2e^{-2r}\)、\(P(r<R)=1-e^{-2R}(1+2R+2R^2)\) なので、電子がボーア半径 1 つの内側に見つかるのは、\(1-5e^{-2}=32.3\) パーセントにすぎません。\(2p\) では \(P(r)=r^4e^{-r}/24\) で、\(P(r<5a_0)=1-e^{-5}(1+5+\tfrac{25}{2}+\tfrac{125}{6}+\tfrac{625}{24})=0.5595\) です。\(N=2000\) 個の点では、測定された割合はこの値からおよそ \(\sqrt{0.56\times0.44/2000}=0.011\) 以内に入るはずです。\(3p_z\) 状態には、\(L_1^3(2r/3)=4-2r/3\) が 0 になる \(r=6a_0\) に動径方向の節が 1 つ、平面 \(z=0\) に角度方向の節が 1 つあります。",
 r"The states shown are the real combinations of \(m\) and \(-m\) used in chemistry (\(p_x\), \(p_y\), \(d_{xy}\) and so on), not the complex eigenstates of \(L_z\), whose densities are symmetric about the \(z\) axis. The cloud is scaled so that about 98.5 percent of the probability fits in the frame, so different states are drawn at different scales; the readout gives distances in Bohr radii. The dots are pseudo-random with a fixed seed, so a state always shows the same sample.",
 r"示している状態は、化学で使う \(m\) と \(-m\) の実の組み合わせ（\(p_x\)、\(p_y\)、\(d_{xy}\) など）で、密度が \(z\) 軸のまわりに対称な \(L_z\) の複素固有状態ではありません。雲は、確率の約 98.5 パーセントが枠に収まるように縮尺を変えているので、状態ごとに縮尺が異なります。距離は読み取り欄にボーア半径で示しています。点は固定した種による擬似乱数なので、同じ状態では常に同じ標本が表示されます。",
 'How many nodal surfaces does the 4d state have, and of which kinds?','4d 状態には、どんな種類の節面がいくつありますか？',
 r"Three in all, \(n-1=3\): one radial sphere (\(n-l-1=1\)) and two angular surfaces (\(l=2\)), which are planes or cones depending on \(m\).",
 r"合わせて \(n-1=3\) 個です。動径方向の球面が 1 個（\(n-l-1=1\)）、角度方向の面が 2 個（\(l=2\)）で、後者は \(m\) によって平面か円錐になります。",
 [p('n',r'Principal quantum number \(n\)',r'主量子数 \(n\)',1,4,1,2),p('l',r'Orbital quantum number \(l\)',r'方位量子数 \(l\)',0,3,1,1),p('m',r'Real orbital index \(m\)',r'実の軌道の添字 \(m\)',-3,3,1,0),p('N','Measurements','測定の回数',200,3000,100,2000),p('R',r'Sphere radius \(R\) (\(a_0\))',r'球の半径 \(R\)（\(a_0\)）',0.5,40,0.5,5)])])
