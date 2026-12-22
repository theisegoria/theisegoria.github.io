# Addition by hand: symmetry and tilings (exec'd by build.py). Lab 2 is 3D.
add_expansion('symmetry-tilings','Symmetry and tilings: the seventeen patterns and the ones that never repeat','対称性とタイリング：十七の模様と、決して繰り返さない模様',r"""A tiled floor, a printed fabric and a crystal all repeat in two independent directions, and their symmetries form a group. The remarkable fact, proved by Fedorov in 1891 and found long before in the tilework of the Alhambra, is that there are exactly seventeen such groups in the plane: every periodic pattern, however ornate, follows one of seventeen rule books for where its motif may be copied.

Behind that number is a constraint on rotations: a lattice can be symmetric under quarter-turns and sixth-turns but never under fifth-turns. For decades fivefold order was therefore thought impossible in matter, until Penrose found tilings with fivefold symmetry that never repeat, and Shechtman found crystals that diffract the same way.

These experiments let you draw a motif under each of the seventeen groups, test which rotations a lattice can survive in three dimensions, and grow a Penrose tiling to see its forbidden diffraction pattern.""",r"""タイル張りの床も、プリント生地も、結晶も、二つの独立な方向に繰り返していて、その対称性は群をなします。驚くべきことに、平面のそのような群はちょうど十七個しかありません。1891 年にフェドロフが証明し、それよりはるか以前にアルハンブラ宮殿のタイル細工に現れていた事実です。どんなに凝った周期的な模様も、模様の複製をどこに置いてよいかを定める十七の規則のどれか一つに従います。

その数の背後には回転への制約があります。格子は四分の一回転や六分の一回転では対称になれますが、五分の一回転では決して対称になれません。そのため 5 回対称の秩序は長い間、物質には不可能だと考えられていました。やがてペンローズが、5 回対称をもち決して繰り返さないタイリングを見つけ、シェヒトマンが同じように回折する結晶を見つけました。

ここでの実験では、十七の群それぞれのもとで模様を描き、3 次元の格子がどの回転に耐えられるかを調べ、ペンローズ・タイリングを育ててその「禁じられた」回折パターンを見ます。""",'geometry','Group theory (groups, generators), linear algebra (rotation and reflection matrices), vectors in the plane','群論（群、生成元）、線形代数（回転と反射の行列）、平面のベクトル','Doris Schattschneider · The plane symmetry groups: their recognition and notation, American Mathematical Monthly 85, 439–450 (1978)','https://doi.org/10.2307/2320063',[
L('wallpaper','1. The seventeen wallpaper groups','1. 十七の壁紙群',
 r"""A wallpaper group is a group of isometries of the plane containing two independent translations and no arbitrarily small ones. Each is a lattice together with a finite list of operations \(x\mapsto Ax+t\) taken modulo the lattice: rotations by \(\pi\), \(2\pi/3\), \(\pi/2\) or \(\pi/3\), reflections, and glide reflections, which reflect and then slide along the mirror.

Try: Draw a motif with the three gold points and choose a group: the pattern is the motif copied by every operation.

Copies by rotations and translations are blue, mirror-image copies orange, so a group without reflections makes a pattern with a handedness. Turn on the symmetry elements to see the mirror lines, the glide lines and the rotation centers marked by their order.""",
 r"""壁紙群とは、平面の等長変換の群で、二つの独立な並進を含み、いくらでも小さな並進は含まないものです。どの壁紙群も、一つの格子と、格子を法として考えた操作 \(x\mapsto Ax+t\) の有限な一覧からなります。操作は \(\pi\)、\(2\pi/3\)、\(\pi/2\)、\(\pi/3\) の回転、反射、そして鏡映してから鏡に沿って滑らせる映進です。

試す：金色の三点で模様を描き、群を選んでください。模様は、すべての操作でその図案を複製したものです。

回転と並進による複製は青、鏡像の複製は橙なので、反射を含まない群では向きのある模様ができます。対称要素を表示すると、鏡映線、映進線、そして次数の印をつけた回転の中心が見えます。""",
 [('Operation','操作',r"x\mapsto Ax+t,\ \ A\in O(2)"),
  ('Two in a row','二つの操作の合成',r"g_1g_2:\ x\mapsto A_1A_2x+(A_1t_2+t_1)"),
  ('Fixed point of a rotation','回転の不動点',r"\text{rotation center: }(I-A)c=t"),
  ('Mirrors and glides','鏡映と映進',r"\begin{aligned}&\text{reflection axis }\hat d:\\&\quad\text{line }\tfrac12(t\cdot\hat n)\,\hat n+s\hat d\\&\quad\text{glide }t\cdot\hat d\end{aligned}"),
  ('Number of operations','操作の個数',r"|G/\Lambda|\in\{1,2,3,4,6,8,12\}")],
 r'In p6m, group 17, one motif becomes 12 copies in each hexagonal cell: 6 by rotations, 6 by reflections. Through every sixfold center pass 6 mirror lines at \(30^\circ\) to each other, and the threefold centers also lie on mirrors. In p4g, group 12, the point group has order 8 like p4m, but the fourfold centers sit off the mirrors, and the mirrors meet only at twofold centers, at right angles. In pg, group 4, no point is fixed by anything: the motif and its mirror image alternate along glide lines, like footprints.',
 r'p6m（群 17）では、一つの図案が六方格子の単位胞ごとに 12 個の複製になります。回転による 6 個と反射による 6 個です。どの 6 回中心にも、互いに \(30^\circ\) をなす 6 本の鏡映線が通り、3 回中心も鏡の上にあります。p4g（群 12）では、点群の位数は p4m と同じ 8 ですが、4 回中心は鏡から外れていて、鏡どうしは 2 回中心でだけ直角に交わります。pg（群 4）では、どの点もどの操作でも固定されません。図案とその鏡像が、足跡のように映進線に沿って交互に並びます。',
 r'The lattice shapes drawn are representative; within each family (oblique, rectangular, centered rectangular, square, hexagonal) any proportions give the same group. If you draw a motif that itself has a symmetry, the pattern can have more symmetry than the group you chose. Glide lines that are also mirrors are drawn as mirrors.',
 r'描いた格子の形は代表例です。同じ族（斜方、長方、面心長方、正方、六方）の中なら、どんな比率でも同じ群になります。図案そのものが対称性をもつように描くと、模様は選んだ群より大きな対称性をもちえます。鏡映線を兼ねる映進線は鏡映線として描いています。',
 'Why do p3m1 and p31m count as different groups, although both have threefold rotations and mirrors?','p3m1 と p31m は、どちらも 3 回回転と鏡をもつのに、別の群として数えるのはなぜですか？',
 r'Because no change of coordinates turns one into the other. In p3m1 every threefold center lies on mirror lines; in p31m the mirrors pass through only one of the three kinds of threefold center, and the other two sit between mirrors. The mirrors of p31m run along the lattice vectors, those of p3m1 across them.',
 r'座標をどう取り替えても、一方を他方に変えられないからです。p3m1 ではすべての 3 回中心が鏡映線の上にあります。p31m では鏡は三種類の 3 回中心のうち一種類だけを通り、残りの二種類は鏡の間にあります。p31m の鏡は格子ベクトルに沿って走り、p3m1 の鏡はそれを横切ります。',
 [p('grp','Group number (IUCr 1 to 17)','群の番号（国際記号の 1 から 17）',1,17,1,17),c('show','Symmetry elements','対称要素',0,1,1,1,[['hide','隠す'],['show','表示']])]),
L('crystal-restriction','2. The crystallographic restriction','2. 結晶学的制約',
 r"""Turn a lattice about an axis by \(2\pi/n\). For the turn to be a symmetry, every lattice point must land on a lattice point, so in the lattice basis the rotation is a matrix of integers and its trace is an integer.

Try: Turn the 3D lattice and watch how many points come home.

But the trace of a rotation by \(\theta\) is \(2\cos\theta\) in the plane and \(1+2\cos\theta\) in space. That leaves \(2\cos(2\pi/n)\in\{-2,-1,0,1,2\}\), so \(n\in\{1,2,3,4,6\}\): no lattice, in two dimensions or three, has fivefold, sevenfold or eightfold symmetry.""",
 r"""格子をある軸のまわりに \(2\pi/n\) 回します。この回転が対称操作であるためには、すべての格子点が格子点に重ならなければならないので、格子の基底で見た回転は整数を成分とする行列で、そのトレースは整数です。

試す：3D の格子を回して、何個の点が元に戻るかを見てください。

ところが角 \(\theta\) の回転のトレースは、平面では \(2\cos\theta\)、空間では \(1+2\cos\theta\) です。すると \(2\cos(2\pi/n)\in\{-2,-1,0,1,2\}\) となり、\(n\in\{1,2,3,4,6\}\) しか残りません。2 次元でも 3 次元でも、5 回、7 回、8 回の対称性をもつ格子はありません。""",
 [('Integer matrix','整数の行列',r"R\Lambda=\Lambda\ \Rightarrow\ [R]_{\text{lattice basis}}\in GL_3(\mathbb Z)"),
  ('Integer trace','整数のトレース',r"\begin{aligned}&\operatorname{tr}R=1+2\cos\frac{2\pi}{n}\in\mathbb Z\\&\quad\Longrightarrow\ n\in\{1,2,3,4,6\}\end{aligned}"),
  ('Axes of the cube','立方体の軸',r"\begin{aligned}\text{cube: }&\ {}C_4\parallel[001]\\&\ C_3\parallel[111]\\&\ C_2\parallel[110]\end{aligned}")],
 r'For \(n=5\) the trace would be \(1+2\cos72^\circ=1.618\), the golden ratio, which is not an integer, so no crystal has a fivefold axis. For \(n=8\) it would be \(1+\sqrt2=2.414\). The simple cubic lattice has fourfold axes along the cube edges, threefold axes along the four body diagonals (turning by \(120^\circ\) about \([111]\) cycles the three edge vectors) and twofold axes along the six face diagonals; the hexagonal lattice adds the sixfold axis.',
 r'\(n=5\) ではトレースは \(1+2\cos72^\circ=1.618\)、黄金比になりますが、これは整数ではないので、5 回軸をもつ結晶はありません。\(n=8\) では \(1+\sqrt2=2.414\) です。単純立方格子は、立方体の辺に沿って 4 回軸、4 本の体対角線に沿って 3 回軸（\([111]\) のまわりの \(120^\circ\) 回転は三つの辺ベクトルを巡回させます）、6 本の面対角線に沿って 2 回軸をもちます。六方格子にはさらに 6 回軸があります。',
 r'The restriction is about lattices, that is, about periodic order. It does not forbid fivefold symmetry of molecules, of finite clusters or of quasicrystals, which are ordered but not periodic. In dimension four and higher other orders appear: \(n=5\) is allowed in four dimensions, which is how quasicrystals are described as slices of higher-dimensional lattices.',
 r'この制約は格子、つまり周期的な秩序についてのものです。分子や有限の集まり、周期的ではないが秩序のある準結晶の 5 回対称を禁じるものではありません。4 次元以上ではほかの次数も現れます。\(n=5\) は 4 次元では許されます。準結晶を高次元の格子の切り口として記述するのはこのためです。',
 'Why is the trace of a lattice symmetry an integer, even though the rotation matrix in Cartesian coordinates has irrational entries?','直交座標での回転行列の成分は無理数なのに、格子の対称操作のトレースが整数になるのはなぜですか？',
 r'In the lattice basis each basis vector is sent to a lattice vector, an integer combination of the basis, so the matrix has integer entries. The trace does not depend on the basis, being the sum of the eigenvalues, so the Cartesian matrix has the same integer trace, \(1+2\cos\theta\), even when its individual entries are irrational.',
 r'格子の基底で見ると、各基底ベクトルは格子ベクトル、つまり基底の整数係数の組み合わせに写るので、行列の成分は整数です。トレースは固有値の和で基底によらないので、直交座標の行列も同じ整数のトレース \(1+2\cos\theta\) をもちます。個々の成分が無理数でも変わりません。',
 [c('lat','Lattice','格子',0,1,1,0,[['simple cubic','単純立方'],['hexagonal','六方']]),c('axis','Axis (cubic)','軸（立方格子）',0,2,1,1,[['[001]','[001]'],['[111]','[111]'],['[110]','[110]']]),p('n',r'Rotation order \(n\)',r'回転の次数 \(n\)',2,8,1,3)]),
L('penrose','3. Penrose tilings: order without repetition','3. ペンローズ・タイリング：繰り返しのない秩序',
 r"""Two rhombs with angles \(72^\circ\) and \(36^\circ\), with matching rules on their edges, tile the plane only non-periodically. The tiling can be grown by deflation: split each tile, drawn here as two Robinson triangles, into smaller triangles in the ratio \(\varphi=(1+\sqrt5)/2\), and rescale.

Try: Deflate the tiling step by step and watch the ratio of the counts approach φ.

Each thin triangle becomes one thin and one thick, each thick one becomes one thin and two thick, so the counts follow a Fibonacci-like recursion and their ratio tends to the irrational \(\varphi\). Such a tiling has fivefold symmetry that the crystallographic restriction forbids to any lattice, and still its diffraction pattern shows sharp spots: it is ordered, just not periodic.""",
 r"""角が \(72^\circ\) と \(36^\circ\) の二種類の菱形は、辺に一致の規則を課すと、平面を非周期的にしか敷き詰められません。このタイリングはデフレーションで育てられます。ここでは二つのロビンソン三角形として描いた各タイルを、比 \(\varphi=(1+\sqrt5)/2\) で小さな三角形に分け、拡大し直します。

試す：タイリングを一段ずつ分割し、個数の比が φ に近づく様子を見てください。

細い三角形は細いもの一つと太いもの一つに、太い三角形は細いもの一つと太いもの二つになるので、個数はフィボナッチ数列のような漸化式に従い、その比は無理数 \(\varphi\) に近づきます。このタイリングは、結晶学的制約がどんな格子にも禁じる 5 回対称をもちますが、それでも回折パターンには鋭い点が現れます。秩序はあるのです。ただ周期的ではないだけです。""",
 [('Counts after one deflation','一回の分割後の個数',r"\binom{N_{\rm thin}}{N_{\rm thick}}_{k+1}=\begin{pmatrix}1&1\\1&2\end{pmatrix}\binom{N_{\rm thin}}{N_{\rm thick}}_{k}"),
  ('Ratio of the counts','個数の比',r"\frac{N_{\rm thick}}{N_{\rm thin}}\longrightarrow\varphi=\frac{1+\sqrt5}2"),
  ('Growth factors','増える倍率',r"\text{eigenvalues }\varphi^{2},\ \varphi^{-2}"),
  ('Diffraction pattern','回折パターン',r"I(\mathbf k)=\frac{1}{N^2}\Bigl|\sum_j e^{i\mathbf k\cdot\mathbf r_j}\Bigr|^2")],
 r'Starting from a wheel of 10 thin triangles, five deflations give 340 thin and 550 thick triangles, a ratio 1.6176 against \(\varphi=1.6180\). The substitution matrix has eigenvalues \(\varphi^2=2.618\) and \(\varphi^{-2}=0.382\), so the number of tiles grows by about 2.618 per step while the tiles shrink by \(\varphi\) in length, \(\varphi^2\) in area, keeping the covered area fixed. Because \(\varphi\) is irrational, no finite block can repeat periodically: the frequencies of the two tiles would then be rational.',
 r'10 個の細い三角形の車輪から始めると、5 回のデフレーションで細い三角形が 340 個、太い三角形が 550 個できます。比は 1.6176 で、\(\varphi=1.6180\) に近い値です。置換行列の固有値は \(\varphi^2=2.618\) と \(\varphi^{-2}=0.382\) なので、タイルの数は一回ごとに約 2.618 倍に増え、タイルは長さで \(\varphi\) 分の 1、面積で \(\varphi^2\) 分の 1 に縮み、覆う面積は変わりません。\(\varphi\) が無理数なので、どの有限な部分も周期的に繰り返すことはできません。もし繰り返せば、二種類のタイルの頻度の比は有理数になるはずです。',
 r'The tiling grown from one wheel has exact fivefold symmetry about its center; a typical Penrose tiling has only statistical fivefold symmetry. The diffraction is computed from a few hundred vertices, so the spots have a finite width and weak side lobes; for the infinite tiling they are true points, dense in the plane but with only finitely many above any intensity. Matching rules on the edges, not drawn here, are what force non-periodicity on someone tiling by hand.',
 r'一つの車輪から育てたタイリングは、中心のまわりに厳密な 5 回対称をもちます。典型的なペンローズ・タイリングがもつのは、統計的な 5 回対称だけです。回折は数百個の頂点から計算しているので、点には有限の幅と弱い副極大があります。無限のタイリングではそれらは本当の点になり、平面に稠密に並びますが、ある強度より強いものは有限個だけです。手でタイルを敷く人に非周期性を強いるのは、ここでは描いていない辺の一致の規則です。',
 'Why does the diffraction pattern have tenfold symmetry when the tiling has only fivefold symmetry?','タイリングには 5 回対称しかないのに、回折パターンが 10 回対称になるのはなぜですか？',
 r'Diffraction measures \(|\hat\rho(\mathbf k)|^2\), and for real scatterers \(\hat\rho(-\mathbf k)=\overline{\hat\rho(\mathbf k)}\), so the intensity is always symmetric under \(\mathbf k\mapsto-\mathbf k\), a half-turn. A fivefold symmetry combined with the half-turn gives tenfold symmetry, which is what Shechtman saw in 1982 in an aluminum–manganese alloy.',
 r'回折が測るのは \(|\hat\rho(\mathbf k)|^2\) で、実数の散乱体では \(\hat\rho(-\mathbf k)=\overline{\hat\rho(\mathbf k)}\) なので、強度は必ず \(\mathbf k\mapsto-\mathbf k\)、つまり半回転について対称です。5 回対称と半回転を合わせると 10 回対称になります。シェヒトマンが 1982 年にアルミニウムとマンガンの合金で見たのがこれです。',
 [p('steps','Deflation steps','デフレーションの回数',1,6,1,5)])])
