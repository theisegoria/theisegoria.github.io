# Addition by hand: Riemann surfaces (exec'd by build.py after batch-six.py). All three labs are 3D.
add_expansion('riemann-surfaces','Riemann surfaces: where many-valued functions live','リーマン面：多価関数のすみか','The square root of a complex number has two values, and if you follow one of them round the origin it turns into the other. Riemann’s answer was to stop treating such a function as many-valued on the plane and to build a new surface on which it is single-valued: several sheets, glued crosswise along cuts. The branch points decide how the sheets join, the topology of the result (its genus) follows from counting them, and the simplest closed Riemann surface of all, the sphere, is where Möbius transformations act as rigid motions and flows.','複素数の平方根には値が二つあり、一方を原点のまわりにたどると、もう一方に変わります。リーマンの答えは、そのような関数を平面上の多価関数として扱うのをやめ、それが一価になる新しい曲面を作ることでした。何枚かのシートを、切れ目に沿って交差させて貼り合わせるのです。分岐点がシートのつながり方を決め、できた曲面の位相（種数）は分岐点を数えれば決まります。そして最も単純な閉じたリーマン面である球面の上では、メビウス変換が回転や流れとしてはたらきます。','geometry','Complex numbers, the complex logarithm, and the Euler characteristic','複素数、複素対数、オイラー標数','Rick Miranda · Algebraic Curves and Riemann Surfaces (American Mathematical Society, Graduate Studies in Mathematics 5, 1995)','https://bookstore.ams.org/gsm-5',[
L('branch-sheets','1. Square roots and logarithms live on surfaces','1. 平方根と対数は曲面の上に住む',
 r"""Pick a starting value of \(\sqrt z\) and follow it continuously as z travels round a loop. If the loop does not go round 0 you come back to the value you started with; if it goes round once, you come back to its negative.

Try: Move the loop, change its size, and send it round more than once.

So \(\sqrt z\) is really a function on a surface made of two copies of the plane, cut along a ray from 0 and glued crosswise. The cube root needs three sheets, and the logarithm infinitely many, stacked like a spiral staircase because every turn adds \(2\pi i\). The 3D view draws Im w above each point of the plane for all branches at once.""",
 r"""\(\sqrt z\) の値を一つ選び、z が輪の上を動くあいだ連続的にたどります。輪が 0 を回らなければ最初の値に戻り、一回まわれば符号の反転した値に戻ります。

試す：輪を動かし、大きさを変え、何回か回してください。

つまり \(\sqrt z\) は、0 から出る半直線に沿って切った平面を二枚用意し、交差させて貼り合わせた曲面の上の関数なのです。立方根には三枚のシートが必要で、対数には無限枚が必要です。一回まわるごとに \(2\pi i\) が加わるので、らせん階段のように積み重なります。3D 表示では、平面の各点の上にすべての分枝の Im w をまとめて描いています。""",
 [('Root after k turns','k 回まわった後の根',r"\begin{aligned}z^{1/m}={}&|z|^{1/m}e^{i\theta/m}\\&\ \xrightarrow{\ \theta\,\mapsto\,\theta+2\pi k\ }\ e^{2\pi ik/m}\,z^{1/m}\end{aligned}"),
  ('Logarithm after k turns','k 回まわった後の対数',r"\begin{aligned}\log z={}&\ln|z|+i\theta\\&\ \xrightarrow{\ \theta\,\mapsto\,\theta+2\pi k\ }\ \log z+2\pi ik\end{aligned}"),
  ('Winding number','回転数',r"k=\frac1{2\pi i}\oint\frac{dz}{z}")],
 r'Start at \(z=1.3\) with \(w=\sqrt{1.3}=1.140\) and walk once round the circle of radius 0.9 about 0.4, which encloses 0: the argument of z grows by \(2\pi\), so w ends at \(1.140\,e^{i\pi}=-1.140\). Round the same loop the cube root ends at \(e^{2\pi i/3}\sqrt[3]{1.3}\), and after two turns the logarithm has gained \(4\pi i\approx12.566i\).',
 r'\(z=1.3\)、\(w=\sqrt{1.3}=1.140\) から出発し、0 を囲む中心 0.4、半径 0.9 の円を一周すると、z の偏角は \(2\pi\) 増えるので、w は \(1.140\,e^{i\pi}=-1.140\) で終わります。同じ輪で立方根は \(e^{2\pi i/3}\sqrt[3]{1.3}\) で終わり、二周すると対数は \(4\pi i\approx12.566i\) 増えます。',
 r'The picture plots \((x,y,\operatorname{Im}w)\), so the square-root surface seems to pass through itself along the negative real axis. That crossing is an artifact of drawing a surface that really lives in four real dimensions in three; the Riemann surface itself has no self-intersection. For the logarithm the height is \(\theta\) shrunk by a factor of 0.16 so that three turns fit.',
 r'図は \((x,y,\operatorname{Im}w)\) を描いているので、平方根の曲面は負の実軸に沿って自分自身を突き抜けているように見えます。これは本当は実四次元にある曲面を三次元に描いたための見かけで、リーマン面そのものに自己交差はありません。対数では、三周が収まるように高さを \(\theta\) の 0.16 倍にしています。',
 'Why can the loop not shrink to a point without changing the answer?','なぜ答えを変えずに輪を一点に縮めることができないのですか？',
 r'Because to shrink it you would have to pass it over 0, where the function has no derivative and the sheets meet. Away from the branch point the continued value depends only on how many times the loop winds round it, and that integer cannot change continuously.',
 r'縮めるには輪を 0 の上を通過させなければならず、そこでは関数が微分可能でなく、シートが出会っているからです。分岐点から離れていれば、接続した値は輪がそのまわりを何回回るかだけで決まり、その整数は連続的には変われません。',
 [c('func','Function','関数',0,2,1,0,[['√z','√z'],['∛z','∛z'],['log z','log z']]),p('cx','Loop center, real part','輪の中心の実部',-1.6,1.6,0.05,0.4),p('cy','Loop center, imaginary part','輪の中心の虚部',-1.6,1.6,0.05,0),p('R','Loop radius','輪の半径',0.2,1.6,0.05,0.9),p('turns','Turns','回る回数',1,3,1,1)]),
L('branch-genus','2. Gluing sheets: branch points and genus','2. シートを貼り合わせる：分岐点と種数',
 r"""The curve \(w^2=(z-a_1)\cdots(z-a_n)\) defines a two-sheeted surface over the z-plane: the sheets carry \(+w\) and \(-w\) and meet only at the roots \(a_k\). A loop round one branch point swaps the sheets, round two brings you back, so cuts can join the branch points in pairs (and the last one to \(\infty\) when n is odd).

Try: Drag the branch points, change their number, and move the loop.

Glue two cut spheres crosswise along their cuts and you get a closed surface whose genus follows from the Riemann–Hurwitz formula.""",
 r"""曲線 \(w^2=(z-a_1)\cdots(z-a_n)\) は z 平面の上の二枚のシートからなる曲面を定めます。シートは \(+w\) と \(-w\) を担い、根 \(a_k\) でだけ出会います。一つの分岐点を回る輪はシートを入れ替え、二つを回る輪は元に戻るので、切れ目は分岐点を二つずつ結べばよく、n が奇数なら最後の一つを \(\infty\) と結びます。

試す：分岐点をドラッグし、数を変え、輪を動かしてください。

切れ目を入れた二つの球面を切れ目に沿って交差させて貼り合わせると閉曲面ができ、その種数はリーマン・フルヴィッツの公式から決まります。""",
 [('Riemann–Hurwitz formula','リーマン・フルヴィッツの公式',r"\chi(X)=2\,\chi(\hat{\mathbb C})-B=4-B"),
  ('Genus from branch points','分岐点から決まる種数',r"g=\frac{B-2}{2}"),
  ('Genus from the degree','次数から決まる種数',r"\begin{aligned}&B=\begin{cases}n&n\text{ even}\\n+1&n\text{ odd (}\infty\text{ branches too)}\end{cases}\\&\quad\Rightarrow\quad g=\Big\lfloor\frac{n-1}2\Big\rfloor\end{aligned}")],
 r'With four branch points there are two cuts, and the two slit spheres glue into a torus: \(B=4\), \(\chi=0\), \(g=1\). A cubic \(w^2=z^3-z\) also has \(g=1\), because \(\infty\) is a fourth branch point; this is an elliptic curve. Five or six roots give \(B=6\) and a surface with two holes.',
 r'分岐点が四つなら切れ目は二本で、切れ目を入れた二つの球面はトーラスに貼り合わされます。\(B=4\)、\(\chi=0\)、\(g=1\) です。三次式 \(w^2=z^3-z\) も \(\infty\) が四つ目の分岐点になるので \(g=1\) で、これは楕円曲線です。根が五つか六つなら \(B=6\) で、穴が二つある曲面になります。',
 r'The 3D view draws the sheets as graphs of \(\operatorname{Re}w\), compressed so large values do not dominate, and colored by \(\operatorname{Im}w\); the slits you see are where the drawing cuts the surface to keep each sheet single-valued, and their position is arbitrary. The genus does not depend on where the cuts go, only on how many branch points there are, and it assumes the roots are distinct.',
 r'3D 表示ではシートを \(\operatorname{Re}w\) のグラフとして描き、大きな値が目立ちすぎないように圧縮して、\(\operatorname{Im}w\) で色を付けています。見える切れ込みは、各シートを一価に保つために描画が曲面を切った場所で、その位置は任意です。種数は切れ目の位置によらず分岐点の数だけで決まります。根は相異なるとしています。',
 r'Why does \(\infty\) become a branch point when n is odd?',r'なぜ n が奇数のとき \(\infty\) が分岐点になるのですか？',
 r'Because a very large loop encloses all n roots, and going round it multiplies \(w\) by \((-1)^n\). For odd n that is \(-1\): the sheets swap, so the loop must be going round a branch point, and the only one left outside it is \(\infty\).',
 r'非常に大きな輪は n 個の根をすべて囲み、それを回ると \(w\) は \((-1)^n\) 倍になるからです。n が奇数なら \(-1\) でシートが入れ替わるので、輪は何かの分岐点を回っているはずで、その外側に残っているのは \(\infty\) だけです。',
 [p('n','Number of branch points n','分岐点の数 n',2,6,1,4),p('cx','Loop center, real part','輪の中心の実部',-1.8,1.8,0.05,0.55),p('cy','Loop center, imaginary part','輪の中心の虚部',-1.8,1.8,0.05,0),p('R','Loop radius','輪の半径',0.15,1.8,0.05,0.6)]),
L('riemann-sphere','3. The Riemann sphere and Möbius maps','3. リーマン球面とメビウス変換',
 r"""Add one point \(\infty\) to the plane and it closes up into a sphere: project each point of the unit sphere from its north pole onto the equatorial plane, and the north pole itself goes to \(\infty\). On this sphere the Möbius transformations \(z\mapsto(az+b)/(cz+d)\) are exactly the conformal one-to-one maps.

Try: Choose a type, its strength and the tilt of its axis, and drag a point on the sphere.

Each has one or two fixed points, and one number, the trace squared of its normalized matrix, says how it moves everything else: rotating, streaming from one fixed point to the other, spiraling, or sliding along circles that all touch at a single point.""",
 r"""平面に点 \(\infty\) を一つ加えると、閉じて球面になります。単位球面の各点を北極から赤道面へ射影し、北極そのものは \(\infty\) に送るのです。この球面の上では、メビウス変換 \(z\mapsto(az+b)/(cz+d)\) がちょうど等角な一対一の写像全体です。

試す：型、強さ、軸の傾きを選び、球面上の点をドラッグしてください。

各変換は一つか二つの固定点をもち、正規化した行列のトレースの二乗という一つの数が、他のすべての点の動き方を決めます。回転するか、一方の固定点から他方へ流れるか、らせんを描くか、一点で接する円に沿って滑るかです。""",
 [('Projection from the north pole','北極からの射影',r"z=\frac{X+iY}{1-Z}"),
  ('Möbius map and its type','メビウス変換とその型',r"\begin{aligned}&f(z)=\frac{az+b}{cz+d},\ ad-bc=1:\\&\operatorname{tr}^2=(a+d)^2\ \begin{cases}\in[0,4)&\text{elliptic}\\=4&\text{parabolic}\\>4&\text{hyperbolic}\\\notin[0,\infty)&\text{loxodromic}\end{cases}\end{aligned}")],
 r'The hyperbolic map \(z\mapsto e\,z\) has normalized matrix \(\operatorname{diag}(e^{1/2},e^{-1/2})\) and \(\operatorname{tr}^2=e+2+e^{-1}=5.086>4\): points stream out of 0 and into \(\infty\). The rotation \(z\mapsto iz\) has \(\operatorname{tr}^2=4\cos^2(\pi/4)=2\). Tilting the axis by \(30^\circ\) about the real axis moves the fixed points to \(0.268i\) and \(-3.732i\), a pair of antipodal points on the sphere, and leaves the trace unchanged.',
 r'双曲型の写像 \(z\mapsto e\,z\) の正規化した行列は \(\operatorname{diag}(e^{1/2},e^{-1/2})\) で、\(\operatorname{tr}^2=e+2+e^{-1}=5.086>4\) です。点は 0 から湧き出して \(\infty\) へ流れ込みます。回転 \(z\mapsto iz\) では \(\operatorname{tr}^2=4\cos^2(\pi/4)=2\) です。軸を実軸のまわりに \(30^\circ\) 傾けると固定点は \(0.268i\) と \(-3.732i\) に移ります。これは球面上の対蹠点の組で、トレースは変わりません。',
 r'Each type is shown in a standard position (fixed points 0 and \(\infty\), or \(\infty\) alone for the parabolic case) and then conjugated by a rotation of the sphere, which is itself a Möbius map; conjugation moves the fixed points but keeps the type and the trace. The flow is the one-parameter family \(f_t\) with \(f_1=f\), played for \(-1\le t\le1\).',
 r'各型は標準の位置（固定点が 0 と \(\infty\)、放物型では \(\infty\) だけ）で作り、球面の回転で共役をとっています。球面の回転もメビウス変換で、共役は固定点を動かしますが、型とトレースは保ちます。流れは \(f_1=f\) となる一径数族 \(f_t\) で、\(-1\le t\le1\) の範囲を再生しています。',
 'Why does a Möbius map send circles to circles?','なぜメビウス変換は円を円に移すのですか？',
 r'Because every one is a composition of translations, scalings, rotations and the inversion \(z\mapsto1/z\), and each of these maps circles and lines to circles and lines. On the sphere a line is just a circle through \(\infty\), so the statement is simply that circles go to circles.',
 r'どのメビウス変換も平行移動、拡大縮小、回転、反転 \(z\mapsto1/z\) の合成で、そのどれもが円と直線を円と直線に移すからです。球面の上では直線は \(\infty\) を通る円にすぎないので、円が円に移るというだけのことになります。',
 [c('kind','Type','型',0,3,1,1,[['Elliptic','楕円型'],['Hyperbolic','双曲型'],['Parabolic','放物型'],['Loxodromic','斜航型']]),p('amount','Strength','強さ',0.1,1,0.05,0.5),p('tilt','Tilt of the axis (°)','軸の傾き（°）',0,90,5,30)])])
