# Addition by hand: knot theory (exec'd by build.py after batch-six.py).
extra_sources['torus-knots']=('The Knot Atlas · Torus knots','https://katlas.org/wiki/36_Torus_Knots')
add_expansion('knot-theory','Knot theory: telling tangles apart','結び目理論：絡まりを見分ける','How to prove two tangled loops are different when no amount of pulling will tell you. Reidemeister moves and what they leave alone, coloring a diagram and the determinant behind it, and the torus knots, the one family where every invariant has a formula.','どれだけ引っ張っても分からないとき、絡まった二つの輪が別物だとどう証明するかを扱います。ライデマイスター移動とそれが変えないもの、図の彩色とその背後にある行列式、そしてすべての不変量に公式があるただ一つの族、トーラス結び目を調べます。','geometry','Algebraic topology and group theory','代数的位相幾何学と群論','The Knot Atlas','https://katlas.org/wiki/Main_Page',[
L('reidemeister','1. Reidemeister moves','1. ライデマイスター移動',
 r"""A knot is a closed curve in space; a diagram is its shadow on the page with a gap at each under-crossing. Reidemeister showed that two diagrams represent the same knot exactly when one can be turned into the other by planar wiggling and three local moves: R1 adds or removes a kink, R2 pokes one strand across another, R3 slides a strand across a crossing.

Try: Choose a move and press Play.

The diagram is a real space curve, recomputed frame by frame, and the readout counts its crossings, adds up their signs (the writhe) and evaluates the determinant. Watch the writhe jump by one under R1 while the other two moves leave it alone, and watch the determinant never change: a quantity that survives all three moves is an invariant of the knot itself.""",
 r"""結び目とは空間内の閉じた曲線で、図とはそれを紙に落とした影に、下をくぐる交点ごとに切れ目を入れたものです。ライデマイスターは、二つの図が同じ結び目を表すのは、平面上での変形と三つの局所的な移動で一方を他方に変えられるとき、そのときに限ることを示しました。R1 はねじりを加えるか取り除き、R2 は一本のひもを別のひもの向こうへ差し込み、R3 はひもを交点の向こうへ滑らせます。

試す：移動を選んで再生を押してください。

図は本物の空間曲線で、一コマごとに計算し直され、読み出しは交点を数え、その符号の和（ライズ）をとり、行列式を求めます。R1 でライズが 1 だけ跳ぶのに、他の二つの移動では動かないこと、そして行列式が決して変わらないことを見てください。三つの移動すべてを生き延びる量は、結び目そのものの不変量です。""",
 [('Writhe','ライズ',r"\begin{aligned}w(D)&=\sum_{c}\varepsilon(c)\\\varepsilon(c)&=\pm1\end{aligned}"),
  ('Effect of the moves','移動の効果',r"\begin{aligned}w&\xrightarrow{R1}w\pm1\\w&\xrightarrow{R2,\,R3}w\end{aligned}"),
  ('Determinant','行列式',r"\det K=\bigl|\det M_{ij}\bigr|")],
 r'The closed braid \(\sigma_1\sigma_2\sigma_1\sigma_2\) is a trefoil drawn with four positive crossings, so its writhe is \(4\) and its determinant is \(3\). The standard three-crossing trefoil has writhe \(\pm3\) and the same determinant. After the R1 kink the readout shows \(5\) crossings, writhe \(5\), determinant \(3\); after R2, \(6\) crossings, writhe \(4\), determinant \(3\).',
 r'閉じた組みひも \(\sigma_1\sigma_2\sigma_1\sigma_2\) は正の交点四つで描いた三葉結び目なので、ライズは \(4\)、行列式は \(3\) です。標準的な交点三つの三葉結び目はライズ \(\pm3\) で、行列式は同じです。R1 のねじりの後、読み出しは交点 \(5\)、ライズ \(5\)、行列式 \(3\) を示し、R2 の後は交点 \(6\)、ライズ \(4\)、行列式 \(3\) を示します。',
 r'The theorem says that equal knots are connected by a chain of moves; it does not bound the length of the chain, and a diagram may have to get more complicated before it can get simpler. Invariance is only ever proved one move at a time. At the single instant of an R3 move when three strands meet, the diagram is not regular and the readout momentarily counts a triple point.',
 r'この定理は、等しい結び目は移動の列でつながっていると言うだけで、列の長さを抑えてはくれません。図は単純になる前にいったん複雑にならざるを得ないこともあります。不変性は必ず一つの移動ごとに証明されます。R3 で三本のひもが一点に集まる一瞬だけ、図は正則ではなく、読み出しは一時的に三重点を数えます。',
 'Writhe is not a knot invariant, yet it appears in the definition of the Jones polynomial. How is that repaired?','ライズは結び目の不変量ではないのに、ジョーンズ多項式の定義に現れます。それはどう修復されるのですか？',
 r'The Kauffman bracket \(\langle D\rangle\) is invariant under R2 and R3 but picks up a factor \((-A^{3})^{\mp1}\) under R1. Multiplying by \((-A^{3})^{-w(D)}\) cancels exactly that factor, because R1 changes \(w\) by the same \(\pm1\). Two non-invariants fail in the same way and their product is an invariant.',
 r'カウフマンのブラケット \(\langle D\rangle\) は R2 と R3 では不変ですが、R1 では因子 \((-A^{3})^{\mp1}\) を拾います。\((-A^{3})^{-w(D)}\) を掛けると、R1 が \(w\) を同じ \(\pm1\) だけ変えるので、その因子がちょうど打ち消されます。二つの非不変量が同じ仕方で崩れ、その積が不変量になるのです。',
 [c('move','Move','移動',0,2,1,0,[['R1: kink','R1：ねじり'],['R2: poke','R2：差し込み'],['R3: slide','R3：滑らせる']])]),
L('tricolour','2. Coloring a knot','2. 結び目を彩色する',
 r"""Cut a diagram at every under-crossing and it falls into arcs. A tricoloring paints each arc with one of three colors so that at every crossing the three arcs meeting there are all the same or all different. Painting everything one color always works, and each Reidemeister move carries valid colorings to valid colorings one to one, so the number of tricolorings is an invariant.

Try: Choose a knot and click the arcs; the ticks show which crossings obey the rule.

The rule at a crossing is the congruence 2·(over) − (in) − (out) ≡ 0 mod 3, and stacking those rows gives the coloring matrix. Any (n−1)×(n−1) minor of it has the same absolute value, the determinant of the knot, and a knot has a coloring with n colors that is not all one color exactly when gcd(n, det) > 1. Move the slider n to test that.""",
 r"""図を下をくぐる交点ごとに切ると、いくつかの弧に分かれます。三彩色とは、各弧を三色のいずれかで塗り、どの交点でもそこに集まる三本の弧がすべて同じ色かすべて異なる色になるようにすることです。すべてを一色で塗れば必ず成り立ち、ライデマイスター移動はどれも正しい彩色を正しい彩色へ一対一に移すので、三彩色の数は不変量です。

試す：結び目を選んで弧をクリックしてください。印は、どの交点が規則に従っているかを示します。

交点での規則は合同式 2·(上) − (入) − (出) ≡ 0 mod 3 で、その行を並べたものが彩色行列です。その任意の (n−1)×(n−1) 小行列式は絶対値が同じで、それが結び目の行列式です。そして一色でない n 色の彩色が存在するのは、ちょうど gcd(n, det) > 1 のときです。スライダー n を動かして確かめてください。""",
 [('Rule at a crossing','交点での規則',r"2c_{\mathrm{over}}-c_{\mathrm{in}}-c_{\mathrm{out}}\equiv0\pmod n"),
  ('Determinant','行列式',r"\det K=\bigl|(n-1)\times(n-1)\text{ minor of }M\bigr|"),
  ('Number of 3-colorings','三彩色の数',r"\#\{\text{3-col}\}=3^{\dim\ker_{\mathbb F_3}M}")],
 r'For the trefoil the matrix has rows \((2,-1,-1)\), \((-1,2,-1)\), \((-1,-1,2)\); the minor \(\begin{vmatrix}2&-1\\-1&2\end{vmatrix}=3\) is the determinant. Over \(\mathbb F_3\) the rows are all multiples of \((1,1,1)\), so the kernel has dimension \(2\) and there are \(3^{2}=9\) tricolorings, \(3\) trivial and \(6\) that use all three colors. For the figure-eight the minor gives \(5\), \(\gcd(3,5)=1\), and only the three one-color paintings satisfy every crossing.',
 r'三葉結び目では行列の行が \((2,-1,-1)\)、\((-1,2,-1)\)、\((-1,-1,2)\) で、小行列式 \(\begin{vmatrix}2&-1\\-1&2\end{vmatrix}=3\) が行列式です。\(\mathbb F_3\) 上では行はすべて \((1,1,1)\) の倍数なので核の次元は \(2\)、三彩色は \(3^{2}=9\) 通りで、自明なものが \(3\) 通り、三色すべてを使うものが \(6\) 通りです。8の字結び目では小行列式が \(5\) で \(\gcd(3,5)=1\) なので、すべての交点を満たすのは一色で塗る三通りだけです。',
 r'Colorability is a coarse test. The trefoil and the stevedore knot \(6_1\) both have nine tricolorings, and the figure-eight, the cinquefoil and the unknot all have three; the determinant separates some of these pairs but not all, and the knots \(6_1\) and \(9_{46}\) share the same determinant. A trefoil and its mirror image are indistinguishable by every quantity on this page. Counting colorings by brute force costs \(n^{a}\) for \(a\) arcs, which is why the readout stops at \(n=7\).',
 r'彩色可能性は粗い判定法です。三葉結び目とステベドア結び目 \(6_1\) はどちらも三彩色が九通りで、8の字結び目、五つ葉結び目、自明な結び目はどれも三通りです。行列式はこれらの組のいくつかを区別しますがすべてではなく、結び目 \(6_1\) と \(9_{46}\) は同じ行列式をもちます。三葉結び目とその鏡像は、このページのどの量でも区別できません。総当たりで彩色を数えるには弧の数 \(a\) に対して \(n^{a}\) の手間がかかるので、読み出しは \(n=7\) で止めています。',
 'Why does every row of the coloring matrix sum to zero, and what does that say about its rank?','彩色行列のどの行も和が 0 になるのはなぜで、それは階数について何を語っていますか？',
 r'Each row is \(2-1-1=0\). So the all-ones vector is in the kernel over every ring: the constant colorings are always solutions, and the rank of \(M\) is at most \(n-1\). Deleting one row and one column removes exactly that redundancy, and the minor measures how much more than the constants survives; that its absolute value does not depend on which row and column are deleted is the theorem that makes the determinant well defined.',
 r'各行は \(2-1-1=0\) です。したがって成分がすべて 1 のベクトルはどの環の上でも核に入り、定数彩色はつねに解で、\(M\) の階数は高々 \(n-1\) です。一行と一列を消すとちょうどその冗長さが取り除かれ、小行列式は定数彩色のほかにどれだけ残るかを測ります。その絶対値がどの行と列を消すかによらないことが、行列式を well-defined にする定理です。',
 [c('knot','Knot','結び目',0,4,1,1,[['unknot, 2 crossings','自明な結び目（交点 2）'],['trefoil 3₁','三葉結び目 3₁'],['figure-eight 4₁','8の字結び目 4₁'],['cinquefoil 5₁','五つ葉結び目 5₁'],['stevedore 6₁','ステベドア結び目 6₁']]),p('n','Number of colors n','色の数 n',3,7,1,3)]),
L('torus-knots','3. Torus knots T(p, q)','3. トーラス結び目 T(p, q)',
 r"""Wind a curve p times around the axis of a torus and q times through its hole, and close it up: that is the torus knot T(p, q), one closed curve when gcd(p, q) = 1 and a link of gcd(p, q) components otherwise.

Try: Drag the torus to rotate it, and move p and q.

On the flat torus beside it the same curve is a straight line of slope q/p, which is why T(p, q) and T(q, p) are the same knot: swapping the two angles is a symmetry of the torus.

For this family every hard invariant has a closed form. The crossing number is min(p(q−1), q(p−1)), the genus and the unknotting number both equal (p−1)(q−1)/2, and the Alexander polynomial is a ratio of cyclotomic products. Try (2, 3), (2, 5) and (3, 4), then a pair with a common factor.""",
 r"""トーラスの軸のまわりに p 回、穴に q 回巻きつけて曲線を閉じたものがトーラス結び目 T(p, q) です。gcd(p, q) = 1 なら一本の閉曲線で、そうでなければ gcd(p, q) 成分の絡み目になります。

試す：トーラスをドラッグして回転させ、p と q を動かしてください。

隣の平らなトーラスの上では同じ曲線が傾き q/p の直線になります。T(p, q) と T(q, p) が同じ結び目なのはそのためで、二つの角を入れ替えることはトーラスの対称性です。

この族では難しい不変量にもすべて閉じた式があります。交点数は min(p(q−1), q(p−1))、種数と結び目解消数はともに (p−1)(q−1)/2、アレクサンダー多項式は円分多項式の積の比です。(2, 3)、(2, 5)、(3, 4) を試し、それから公約数をもつ組を試してください。""",
 [('Alexander polynomial','アレクサンダー多項式',r"\Delta_{T(p,q)}(t)=\frac{(t^{pq}-1)(t-1)}{(t^{p}-1)(t^{q}-1)}"),
  ('Crossing number','交点数',r"c=\min\bigl(p(q-1),\,q(p-1)\bigr)"),
  ('Genus and unknotting number','種数と結び目解消数',r"g=u=\frac{(p-1)(q-1)}{2}")],
 r'For \(T(3,4)\): \(\Delta(t)=\dfrac{(t^{12}-1)(t-1)}{(t^{3}-1)(t^{4}-1)}=t^{6}-t^{5}+t^{3}-t+1\), degree \(6=2g\) with \(g=3\), crossing number \(\min(9,8)=8\), and the closed 3-braid \((\sigma_1\sigma_2)^{4}\) has exactly \(8\) crossings, so that drawing is minimal. For \(T(2,3)\), \(\Delta=t^{2}-t+1\) and \(g=1\): the trefoil bounds a torus with one hole.',
 r'\(T(3,4)\) では \(\Delta(t)=\dfrac{(t^{12}-1)(t-1)}{(t^{3}-1)(t^{4}-1)}=t^{6}-t^{5}+t^{3}-t+1\) で、次数は \(6=2g\)、\(g=3\)、交点数は \(\min(9,8)=8\) です。閉じた 3 本組みひも \((\sigma_1\sigma_2)^{4}\) の交点はちょうど \(8\) なので、その描き方は最小です。\(T(2,3)\) では \(\Delta=t^{2}-t+1\)、\(g=1\) で、三葉結び目は穴が一つのトーラス面を張ります。',
 r'The genus formula goes back to Seifert and the unknotting number is the theorem of Kronheimer and Mrowka (the Milnor conjecture); neither has an elementary proof, and the readout quotes them rather than computing them from the curve. The Alexander polynomial is defined only up to a unit \(\pm t^{k}\). For a link with \(d>1\) components the readout shows the reduced one-variable polynomial \((t-1)(t^{pq/d}-1)^{d}/((t^{p}-1)(t^{q}-1))\) and the genus of the fiber surface \(((p-1)(q-1)+1-d)/2\); the unknotting formula is stated for knots only. The drawing has \(q(p-1)\) crossings, so it is minimal only when \(p\le q\).',
 r'種数の公式はザイフェルトによるもので、結び目解消数はクロンハイマーとムロウカの定理（ミルナー予想）です。どちらにも初等的な証明はなく、読み出しは曲線から計算するのではなく、これらの定理を引用しています。アレクサンダー多項式は単元 \(\pm t^{k}\) を除いてしか定まりません。成分が \(d>1\) の絡み目では、読み出しは一変数に簡約した多項式 \((t-1)(t^{pq/d}-1)^{d}/((t^{p}-1)(t^{q}-1))\) とファイバー曲面の種数 \(((p-1)(q-1)+1-d)/2\) を示し、結び目解消数の公式は結び目に限って述べています。この図の交点は \(q(p-1)\) 個なので、最小になるのは \(p\le q\) のときだけです。',
 'The unknotting number of T(p, q) equals its genus. Why is one of these inequalities easy and the other hard?','T(p, q) の結び目解消数はその種数に等しいのですが、この二つの不等式の一方が易しく他方が難しいのはなぜですか？',
 r'\(u\le g\) is elementary, since \((p-1)(q-1)/2\) well-chosen crossing changes of the braid diagram unknot it, while \(u\ge g\) needs a lower bound on \(u\), and lower bounds are what invariants are for. For torus knots that bound came only in 1993, from gauge theory.',
 r'\(u\le g\) は初等的です。組みひも図の交点を \((p-1)(q-1)/2\) 個うまく選んで変えれば結び目がほどけるからです。一方 \(u\ge g\) には \(u\) の下からの評価が必要で、下からの評価こそ不変量の仕事です。トーラス結び目に対するこの評価は 1993 年になってようやく、ゲージ理論から得られました。',
 [p('p','p, turns around the axis','p：軸のまわりの回転数',2,7,1,2),p('q','q, turns through the hole','q：穴を通る回数',1,9,1,3)])])
