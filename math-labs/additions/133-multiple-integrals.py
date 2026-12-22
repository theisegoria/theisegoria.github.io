# Addition by hand: multiple integrals and change of variables (exec'd by build.py). Lab 1 is 3D.
add_expansion('multiple-integrals','Multiple integrals and change of variables','重積分と変数変換',r"""A single integral adds up thin strips under a curve; a double integral adds up thin columns under a surface, and a triple integral adds up tiny boxes filling a solid. The definition is the same idea one dimension up: cut the region into small cells, multiply the value of the function at a sample point of each cell by the cell’s area, add, and refine.

Two facts make this computable. Fubini’s theorem says the sum can be organized slice by slice, so a double integral becomes two single integrals done one after the other, with the inner limits allowed to depend on the outer variable. And the change of variables formula says that when the region is described in other coordinates, polar, spherical or anything else, the cells of the new grid are stretched, and the factor of stretching is the absolute value of the Jacobian determinant: \(dA=r\,dr\,d\theta\) in polar coordinates, \(dV=r^2\sin\theta\,dr\,d\theta\,d\varphi\) in spherical ones.

These experiments build the volume of a solid from columns until the sum settles, put the Jacobian on a single cell so you can watch the parallelogram it predicts close on the true curved cell, and use polar coordinates to evaluate \(\int e^{-x^2}dx=\sqrt\pi\), an integral that no antiderivative can reach.""",r"""一変数の積分は曲線の下の細い帯を足し合わせ、二重積分は曲面の下の細い柱を、三重積分は立体を埋める小さな箱を足し合わせます。定義は同じ考えを一次元上げたものです。領域を小さな小区画に切り、各小区画の標本点での関数の値に小区画の面積を掛けて足し、細かくしていきます。

これを計算できるものにするのが二つの事実です。フビニの定理によれば、和は切り口ごとにまとめられるので、二重積分は一変数の積分を二回続けて行うことになり、内側の積分の範囲は外側の変数によってかまいません。そして変数変換の公式によれば、領域を極座標や球座標などほかの座標で表すと、新しい格子の小区画は引き伸ばされ、その伸びの倍率がヤコビ行列式の絶対値になります。極座標では \(dA=r\,dr\,d\theta\)、球座標では \(dV=r^2\sin\theta\,dr\,d\theta\,d\varphi\) です。

ここでの実験では、立体の体積を柱から組み立てて和が落ち着くまで細かくし、一つの小区画にヤコビアンを当てて、それが予言する平行四辺形が本当の曲がった小区画にぴったり近づく様子を見て、極座標を使って原始関数では届かない積分 \(\int e^{-x^2}dx=\sqrt\pi\) を求めます。""",'analysis','Single-variable integration and the fundamental theorem, partial derivatives and the derivative of a map between planes, determinants','一変数の積分と微積分学の基本定理、偏微分と平面から平面への写像の微分、行列式','MIT OpenCourseWare · 18.02SC Multivariable Calculus, Part C: Double integrals; Part A of Unit 4: Triple integrals','https://ocw.mit.edu/courses/18-02sc-multivariable-calculus-fall-2010/pages/3.-double-integrals-and-line-integrals-in-the-plane/',[
L('mi-riemann','1. Volume from columns: Riemann sums over a region','1. 柱から体積を作る：領域上のリーマン和',
 r"""To find the volume under \(z=f(x,y)\) over a region \(D\), cover \(D\) with a grid of square cells of side \(h\), pick a sample point \((x^*,y^*)\) in each cell, and stand a column of height \(f(x^*,y^*)\) on it. The total volume of the columns is the Riemann sum \(S_n=\sum f(x^*,y^*)\,\Delta A\).

Try: Refine the grid, change the sample point, and drag the gold point across the region in either view.

The function is taken to be zero outside \(D\), so a cell counts only if its sample point lands in the region; the cells cut by the boundary are where most of the error lives when \(D\) is curved. As the grid is refined the sum settles onto the double integral, whatever the sample points.

The figure builds three solids whose volumes are known exactly: a paraboloid and a hemisphere over a disc, where polar coordinates give \(8\pi\) and \(16\pi/3\), and a solid over a lens bounded by two parabolas, a region of type I whose iterated integral has inner limits \(\pm(2-x^2/2)\).""",
 r"""領域 \(D\) の上で \(z=f(x,y)\) の下にある体積を求めるには、\(D\) を一辺 \(h\) の正方形の小区画の格子で覆い、各小区画で標本点 \((x^*,y^*)\) を選び、その上に高さ \(f(x^*,y^*)\) の柱を立てます。柱の体積の合計がリーマン和 \(S_n=\sum f(x^*,y^*)\,\Delta A\) です。

試す：格子を細かくし、標本点を変え、どちらの図でも金色の点を領域の上でドラッグしてください。

関数は \(D\) の外では 0 とみなすので、小区画が数えられるのは標本点が領域に入るときだけです。\(D\) が曲がっていると、誤差の大部分は境界に切られる小区画から生じます。格子を細かくしていくと、標本点の選び方によらず、和は二重積分に落ち着きます。

図では体積が厳密にわかっている三つの立体を組み立てます。円板の上の放物面と半球は極座標によりそれぞれ \(8\pi\) と \(16\pi/3\) で、二つの放物線で囲まれたレンズ形の上の立体は、内側の範囲が \(\pm(2-x^2/2)\) となる I 型の領域の累次積分です。""",
 [('Limit of column sums','柱の和の極限',r"\begin{aligned}\iint_D f\,dA&=\lim_{n\to\infty}\sum_{i,j=1}^{n} f(x_i^*,y_j^*)\,\Delta A\\\Delta A&=h^2\end{aligned}"),
  ('Iterated integral','累次積分',r"\iint_D f\,dA=\int_a^b\!\int_{g_1(x)}^{g_2(x)}f(x,y)\,dy\,dx"),
  ('Paraboloid over a disc','円板の上の放物面',r"\begin{aligned}&\iint_{x^2+y^2\le4}(4-x^2-y^2)\,dA\\&\quad=\int_0^{2\pi}\!\int_0^2(4-r^2)\,r\,dr\,d\theta\\&\quad=8\pi\end{aligned}")],
 r'Take the paraboloid \(z=4-x^2-y^2\) on a \(4\times4\) grid over \([-2,2]^2\), so \(\Delta A=1\), sampled at midpoints. The four cells next to the origin have midpoints at distance squared \(0.5\), height \(3.5\). The eight cells with midpoints like \((0.5,1.5)\) have \(x^2+y^2=2.5\), height \(1.5\). The four corner midpoints \((\pm1.5,\pm1.5)\) lie outside the disc and count zero. So \(S_4=4(3.5)+8(1.5)=26\), against the exact \(8\pi=25.133\). In polar coordinates the exact value is one line: \(2\pi\int_0^2(4r-r^3)\,dr=2\pi(8-4)=8\pi\).',
 r'放物面 \(z=4-x^2-y^2\) を \([-2,2]^2\) 上の \(4\times4\) の格子でとり、\(\Delta A=1\)、標本点は中点とします。原点に接する 4 つの小区画の中点は原点からの距離の 2 乗が \(0.5\) で、高さは \(3.5\) です。中点が \((0.5,1.5)\) のような 8 つの小区画は \(x^2+y^2=2.5\) で、高さは \(1.5\) です。四隅の中点 \((\pm1.5,\pm1.5)\) は円板の外にあり、0 と数えます。よって \(S_4=4(3.5)+8(1.5)=26\) で、厳密値 \(8\pi=25.133\) と比べられます。極座標では厳密値は一行で求まります。\(2\pi\int_0^2(4r-r^3)\,dr=2\pi(8-4)=8\pi\) です。',
 r'A Riemann sum over a curved region converges only if the boundary has zero area, which every region here does; the convergence near the boundary is slow and ragged, roughly like \(1/n\), because each boundary cell is counted all or nothing. Fubini’s theorem, which lets you integrate one variable at a time, needs \(f\) integrable over \(D\); for unbounded functions or regions it needs \(\iint|f|\,dA<\infty\). The columns in the figure are drawn with thin gaps between them so they can be told apart; their heights and positions are exact.',
 r'曲がった領域上のリーマン和が収束するのは境界の面積が 0 のときで、ここでの領域はすべてそうです。境界の近くでの収束は遅くて不規則で、おおよそ \(1/n\) のようになります。境界の小区画は全部か無かで数えられるからです。一度に一つの変数ずつ積分してよいというフビニの定理には、\(f\) が \(D\) 上で積分可能であることが必要で、関数や領域が有界でなければ \(\iint|f|\,dA<\infty\) が必要です。図の柱は見分けやすいよう細いすき間をあけて描いていますが、高さと位置は厳密です。',
 'Why does the midpoint sum for the paraboloid sit closer to the exact volume than the lower-left sum?','放物面では、左下での和より中点での和のほうが厳密な体積に近いのはなぜですか？',
 r'Inside a cell, the error of sampling at the midpoint cancels to first order, because the linear part of \(f\) averages to its value at the center; a corner sample is off by about half the change of \(f\) across the cell. The cells cut by the circle add their own error in both cases.',
 r'小区画の中では、\(f\) の一次の部分の平均は中心での値に等しいので、中点で標本をとったときの誤差は一次の範囲で打ち消し合います。角で標本をとると、小区画を横切る \(f\) の変化のおよそ半分だけずれます。円に切られる小区画は、どちらの場合にもそれ自身の誤差を加えます。',
 [c('mode','Solid','立体',0,2,1,0,[['Paraboloid over a disc','円板上の放物面'],['Hemisphere','半球'],['Lens between two parabolas','二つの放物線にはさまれたレンズ形']]),p('n',r'Grid \(n\times n\)',r'格子 \(n\times n\)',2,40,1,8),p('sx',r'Sample point across the cell in \(x\)',r'小区画内の標本点の位置（\(x\) 方向）',0,1,0.05,0.5),p('sy',r'Sample point across the cell in \(y\)',r'小区画内の標本点の位置（\(y\) 方向）',0,1,0.05,0.5)]),
L('mi-jacobian','2. Change of variables: the Jacobian stretches the cells','2. 変数変換：ヤコビアンが小区画を引き伸ばす',
 r"""A map \((r,\theta)\mapsto(x,y)\) carries a plain grid of equal rectangles in the parameter plane to a grid of curved cells. A small cell with sides \(\Delta r\), \(\Delta\theta\) at the corner \((r,\theta)\) is carried, to first order, to the parallelogram spanned by \(\mathbf x_r\Delta r\) and \(\mathbf x_\theta\Delta\theta\), the columns of the derivative matrix times the side lengths, and that parallelogram has area \(|\det D\mathbf x|\,\Delta r\,\Delta\theta=|J|\,\Delta r\,\Delta\theta\).

Try: Drag the corner in either plane.

Adding these up is the change of variables formula. For polar coordinates \(J=r\): cells far from the origin are bigger, and the extra \(r\) in \(r\,dr\,d\theta\) is that growth.

The figure follows one cell through three maps: polar, elliptic polar with \(J=1.44\,r\), and the half-plane through the \(z\) axis in spherical coordinates. There the cell, spun about the axis, sweeps a ring of volume \(s\,\Delta\varphi\) times its area, with \(s=r\sin\theta\) its distance from the axis (Pappus), which is where \(dV=r^2\sin\theta\,dr\,d\theta\,d\varphi\) comes from. The close-up shows the true curved cell against the dashed parallelogram, and the graph shows their ratio going to 1 as the cell shrinks.""",
 r"""写像 \((r,\theta)\mapsto(x,y)\) は、パラメータ平面の等しい長方形からなるただの格子を、曲がった小区画の格子に写します。角 \((r,\theta)\) にある辺 \(\Delta r\)、\(\Delta\theta\) の小さな小区画は、一次の近似で、\(\mathbf x_r\Delta r\) と \(\mathbf x_\theta\Delta\theta\)、つまり微分の行列の列に辺の長さを掛けたものが張る平行四辺形に写されます。その面積は \(|\det D\mathbf x|\,\Delta r\,\Delta\theta=|J|\,\Delta r\,\Delta\theta\) です。

試す：どちらの平面でも角をドラッグしてください。

これを足し合わせたものが変数変換の公式です。極座標では \(J=r\) で、原点から遠い小区画ほど大きく、\(r\,dr\,d\theta\) の余分な \(r\) がその増え方です。

図では一つの小区画を三つの写像で追います。極座標、\(J=1.44\,r\) の楕円極座標、そして球座標で \(z\) 軸を含む半平面です。最後の場合、小区画を軸のまわりに回すと、面積の \(s\,\Delta\varphi\) 倍の体積の輪を掃きます。\(s=r\sin\theta\) は軸からの距離です（パップスの定理）。これが \(dV=r^2\sin\theta\,dr\,d\theta\,d\varphi\) の由来です。拡大図は本当の曲がった小区画と破線の平行四辺形を比べ、グラフは小区画が縮むにつれてその比が 1 に近づく様子を示します。""",
 [('Change of variables','変数変換',r"\begin{aligned}&\iint_{D}f(x,y)\,dx\,dy\\&\quad=\iint_{D'}f\bigl(\mathbf x(r,\theta)\bigr)\,\Bigl|\det\frac{\partial(x,y)}{\partial(r,\theta)}\Bigr|\,dr\,d\theta\end{aligned}"),
  ('Polar coordinates','極座標',r"\begin{aligned}\frac{\partial(x,y)}{\partial(r,\theta)}&=\begin{pmatrix}\cos\theta&-r\sin\theta\\ \sin\theta&r\cos\theta\end{pmatrix}\\|J|&=r\end{aligned}"),
  ('Spherical volume element','球座標の体積要素',r"dV=r^2\sin\theta\,dr\,d\theta\,d\varphi")],
 r'Take the polar cell \(1.2\le r\le1.6\), \(30^\circ\le\theta\le55^\circ\), so \(\Delta r=0.4\) and \(\Delta\theta=25^\circ=0.4363\). Its exact area is \(\tfrac12(1.6^2-1.2^2)(0.4363)=0.56(0.4363)=0.2443\). The Jacobian at the corner predicts \(r\,\Delta r\,\Delta\theta=1.2(0.4)(0.4363)=0.2094\), smaller by the factor \(1+\Delta r/2r=1.1667\). Evaluated at the center \(r=1.4\) it predicts \(1.4(0.4)(0.4363)=0.2443\), exactly right. For a whole ball of radius \(R\), \(\int_0^{2\pi}\!\int_0^\pi\!\int_0^R r^2\sin\theta\,dr\,d\theta\,d\varphi=2\pi\cdot2\cdot\tfrac{R^3}3=\tfrac43\pi R^3\).',
 r'極座標の小区画 \(1.2\le r\le1.6\)、\(30^\circ\le\theta\le55^\circ\) をとると、\(\Delta r=0.4\)、\(\Delta\theta=25^\circ=0.4363\) です。厳密な面積は \(\tfrac12(1.6^2-1.2^2)(0.4363)=0.56(0.4363)=0.2443\) です。角でのヤコビアンによる予言は \(r\,\Delta r\,\Delta\theta=1.2(0.4)(0.4363)=0.2094\) で、\(1+\Delta r/2r=1.1667\) 倍だけ小さくなります。中心 \(r=1.4\) で評価すると \(1.4(0.4)(0.4363)=0.2443\) となり、ちょうど正しい値です。半径 \(R\) の球全体では \(\int_0^{2\pi}\!\int_0^\pi\!\int_0^R r^2\sin\theta\,dr\,d\theta\,d\varphi=2\pi\cdot2\cdot\tfrac{R^3}3=\tfrac43\pi R^3\) です。',
 r'The formula uses the absolute value of the determinant: a map that reverses orientation still stretches areas by \(|J|\). The map must be one to one on the interior of the region, which is why \(\theta\) runs over an interval of length \(2\pi\) and not more; where \(J=0\), at the origin or on the \(z\) axis, it may fail on a set of zero area. Here \(\theta\) in spherical coordinates is measured from the \(z\) axis and \(\varphi\) round it, the ISO and physics convention; many mathematics texts swap the two letters. Angles in the formulas are in radians.',
 r'公式は行列式の絶対値を使います。向きを反転する写像でも、面積は \(|J|\) 倍に伸びます。写像は領域の内部で一対一でなければならず、\(\theta\) が長さ \(2\pi\) の区間を超えて動かないのはそのためです。原点や \(z\) 軸の上のように \(J=0\) となるところでは、面積 0 の集合の上なら一対一でなくてもかまいません。ここでは球座標の \(\theta\) を \(z\) 軸から測り、\(\varphi\) を軸のまわりに測ります。ISO と物理の慣習で、数学の教科書の多くは二つの文字を入れ替えています。式の中の角度はラジアンです。',
 r'Why is the polar area element \(r\,dr\,d\theta\) and not \(dr\,d\theta\)?',r'極座標の面積要素が \(dr\,d\theta\) ではなく \(r\,dr\,d\theta\) なのはなぜですか？',
 r'A step \(d\theta\) moves a point along a circle of radius \(r\), a distance \(r\,d\theta\), not \(d\theta\). The cell is \(dr\) by \(r\,d\theta\), and \(r\) is the Jacobian determinant of the polar map.',
 r'\(d\theta\) の一歩は点を半径 \(r\) の円に沿って動かし、進む距離は \(d\theta\) ではなく \(r\,d\theta\) です。小区画は \(dr\) かける \(r\,d\theta\) で、\(r\) は極座標の写像のヤコビ行列式です。',
 [c('mode','Coordinates','座標',0,2,1,0,[['Polar','極座標'],['Elliptic polar','楕円極座標'],['Spherical, meridian half-plane','球座標の子午面']]),p('r0',r'Corner \(r\)',r'角の \(r\)',0.1,2.6,0.05,1.2),p('th0',r'Corner \(\theta\) (°)',r'角の \(\theta\)（°）',0,359,1,30),p('dr',r'Side \(\Delta r\)',r'辺 \(\Delta r\)',0.05,0.8,0.05,0.4),p('dth',r'Side \(\Delta\theta\) (°)',r'辺 \(\Delta\theta\)（°）',2,60,1,25)]),
L('mi-gaussian','3. The Gaussian integral, squeezed in polar coordinates','3. ガウス積分：極座標による挟み込み',
 r"""The function \(e^{-x^2}\) has no antiderivative made of elementary functions, so \(I=\int_{-\infty}^{\infty}e^{-x^2}dx\) cannot be found by the fundamental theorem. Square it instead. \(I(a)^2=\int_{-a}^{a}e^{-x^2}dx\int_{-a}^{a}e^{-y^2}dy\) is the double integral of \(e^{-(x^2+y^2)}\) over the square \([-a,a]^2\), and that function is round.

Try: Drag the gold corner to grow the square, or press Play.

Over a disc of radius \(R\), polar coordinates bring in the Jacobian factor \(r\), and \(r\,e^{-r^2}\) has the antiderivative \(-\tfrac12e^{-r^2}\): the disc holds exactly \(\pi(1-e^{-R^2})\). The square contains the disc of radius \(a\) and sits inside the disc of radius \(a\sqrt2\); since the integrand is positive, \(\pi(1-e^{-a^2})\le I(a)^2\le\pi(1-e^{-2a^2})\). Both bounds tend to \(\pi\), so \(I=\sqrt\pi\), with no appeal to anything beyond the squeeze. The figure uses \(e^{-k(x^2+y^2)}\), whose total is \(\pi/k\).""",
 r"""関数 \(e^{-x^2}\) には初等関数でできた原始関数がないので、\(I=\int_{-\infty}^{\infty}e^{-x^2}dx\) は微積分学の基本定理では求まりません。そこで 2 乗します。\(I(a)^2=\int_{-a}^{a}e^{-x^2}dx\int_{-a}^{a}e^{-y^2}dy\) は正方形 \([-a,a]^2\) の上での \(e^{-(x^2+y^2)}\) の二重積分で、この関数は丸い形をしています。

試す：金色の角をドラッグして正方形を広げるか、再生を押してください。

半径 \(R\) の円板の上では、極座標によってヤコビアンの因子 \(r\) が入り、\(r\,e^{-r^2}\) には原始関数 \(-\tfrac12e^{-r^2}\) があります。円板に入る量はちょうど \(\pi(1-e^{-R^2})\) です。正方形は半径 \(a\) の円板を含み、半径 \(a\sqrt2\) の円板に含まれます。被積分関数は正なので \(\pi(1-e^{-a^2})\le I(a)^2\le\pi(1-e^{-2a^2})\) です。両方の評価が \(\pi\) に近づくので、挟み込み以外に何も使わずに \(I=\sqrt\pi\) がわかります。図では全体が \(\pi/k\) となる \(e^{-k(x^2+y^2)}\) を使います。""",
 [('Integral up to a','a までの積分',r"I(a)=\int_{-a}^{a}e^{-kx^2}dx"),
  ('Over a disc','円板の上の積分',r"\iint_{r\le R}e^{-kr^2}\,r\,dr\,d\theta=\frac{\pi}{k}\bigl(1-e^{-kR^2}\bigr)"),
  ('The squeeze','挟み込み',r"\begin{aligned}\frac{\pi}{k}\bigl(1-e^{-ka^2}\bigr)&\le I(a)^2\\&\le\frac{\pi}{k}\bigl(1-e^{-2ka^2}\bigr)\end{aligned}"),
  ('Gaussian integral','ガウス積分',r"\int_{-\infty}^{\infty}e^{-kx^2}dx=\sqrt{\frac{\pi}{k}}")],
 r'At \(k=1\), \(a=1\): the inner disc holds \(\pi(1-e^{-1})=1.9859\) and the outer disc \(\pi(1-e^{-2})=2.7164\), while the square holds \(I(1)^2=(\sqrt\pi\,\mathrm{erf}\,1)^2=1.4936^2=2.2310\), between them. At \(a=3\) the bounds are \(\pi(1-e^{-9})=3.14120\) and \(\pi(1-e^{-18})=3.14159\), and \(\sqrt\pi=1.77245\). With \(k=1/(2\sigma^2)\) the same result reads \(\int e^{-x^2/2\sigma^2}dx=\sigma\sqrt{2\pi}\), the constant in the normal distribution.',
 r'\(k=1\)、\(a=1\) では、内側の円板の量は \(\pi(1-e^{-1})=1.9859\)、外側の円板は \(\pi(1-e^{-2})=2.7164\) で、正方形の量 \(I(1)^2=(\sqrt\pi\,\mathrm{erf}\,1)^2=1.4936^2=2.2310\) はそのあいだにあります。\(a=3\) では評価は \(\pi(1-e^{-9})=3.14120\) と \(\pi(1-e^{-18})=3.14159\) で、\(\sqrt\pi=1.77245\) です。\(k=1/(2\sigma^2)\) とすると同じ結果は \(\int e^{-x^2/2\sigma^2}dx=\sigma\sqrt{2\pi}\) となり、正規分布の定数です。',
 r'The usual one-line argument writes \(I^2\) as an integral over the whole plane and switches to polar coordinates at once; that step is justified because the integrand is positive (Tonelli’s theorem), and the squeeze makes the same point with finite regions only. The polar substitution works because of the factor \(r\): \(\int_0^\infty e^{-r^2}dr\) alone would bring us back where we started. The brightness picture shows \(e^{-k(x^2+y^2)}\) on a linear scale.',
 r'よく見る一行の議論では、\(I^2\) を平面全体での積分とみて、すぐに極座標に切り替えます。その一歩は被積分関数が正であることで正当化されます（トネリの定理）。挟み込みは有限の領域だけで同じことを示します。極座標の置換がうまくいくのは因子 \(r\) のおかげで、\(\int_0^\infty e^{-r^2}dr\) だけでは振り出しに戻ってしまいます。明るさの図は \(e^{-k(x^2+y^2)}\) を線形の目盛りで表しています。',
 r'What fraction of the total mass of \(e^{-(x^2+y^2)}\) lies within distance 1 of the origin?',r'\(e^{-(x^2+y^2)}\) の全質量のうち、原点から距離 1 以内にある割合はいくらですか？',
 r'The disc holds \(\pi(1-e^{-1})\) of the total \(\pi\), a fraction \(1-e^{-1}=0.632\).',
 r'円板には全体 \(\pi\) のうち \(\pi(1-e^{-1})\) が入り、割合は \(1-e^{-1}=0.632\) です。',
 [p('a',r'Half-width of the square \(a\)',r'正方形の半幅 \(a\)',0.1,3,0.05,1.2),p('k',r'Rate \(k\) in \(e^{-k(x^2+y^2)}\)',r'\(e^{-k(x^2+y^2)}\) の \(k\)',0.5,2,0.25,1)])])
