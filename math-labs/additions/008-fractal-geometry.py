# Addition by hand: fractal geometry (exec'd by build.py after batch-six.py).
extra_sources['l-systems']=('Przemysław Prusinkiewicz and Aristid Lindenmayer · The Algorithmic Beauty of Plants (Springer, 1990), ch. 1','http://algorithmicbotany.org/papers/abop/abop.pdf')
extra_sources['newton-fractal']=('John Hubbard, Dierk Schleicher and Scott Sutherland · How to find all roots of complex polynomials by Newton’s method, Invent. Math. 146 (2001)','https://doi.org/10.1007/s002220100149')
extra_sources['julia-mandelbrot']=('John Milnor · Dynamics in One Complex Variable: Introductory Lectures (Stony Brook IMS preprint 1990/5)','https://arxiv.org/abs/math/9201272')
add_expansion('fractal-geometry','Fractal geometry: dimension between the integers','フラクタル幾何：整数の間の次元','Sets that look the same at every scale, and the number that measures how much of the plane they fill. Iterated function systems and the Moran equation for the similarity dimension, box counting as the practical estimate, the Mandelbrot set as the map of which Julia sets hold together, rewriting rules that grow curves and plants, and the basins of Newton’s method, whose common boundary is a fractal.','どのスケールで見ても同じに見える集合と、それが平面をどれだけ埋めるかを測る数を扱います。反復関数系と相似次元を与えるモランの方程式、実用的な推定法としての箱数え法、どのジュリア集合がつながっているかの地図としてのマンデルブロ集合、曲線や植物を育てる書き換え規則、そして共通の境界がフラクタルになるニュートン法の吸引域を調べます。','analysis','Measure theory and dynamical systems','測度論と力学系','Kenneth Falconer · Fractal Geometry: Mathematical Foundations and Applications, 2nd ed. (Wiley, 2003)','https://doi.org/10.1002/0470013850',[
L('ifs-chaos-game','1. Iterated function systems','1. 反復関数系',
 r"""A finite family of contractions S₁, …, Sₘ has exactly one non-empty compact set F with F = ⋃ Sᵢ(F), its attractor. The chaos game finds it without ever writing F down: start anywhere, apply a randomly chosen map, and keep the points after the first few.

Try: Press Play to watch the gold start converge onto F and the raster fill in.

When the maps are similarities of ratios rᵢ and their images barely touch, the dimension is the root of the Moran equation Σ rᵢᵈ = 1, plotted on the right. In the custom system, drag the three fixed points: the shape changes but the root does not, until the ratio r passes 1/2 and the pieces overlap.""",
 r"""有限個の縮小写像 S₁, …, Sₘ には、F = ⋃ Sᵢ(F) を満たす空でないコンパクト集合 F がただ一つ存在します。これが吸引集合です。カオスゲームは F を書き下すことなく見つけます。どこからでも始めて、ランダムに選んだ写像を適用し、最初の数点を捨てた残りを描くのです。

試す：再生を押すと、金色の出発点が F に収束し、点描が埋まっていく様子が見えます。

写像が比 rᵢ の相似変換で、その像がほとんど触れ合わないとき、次元はモランの方程式 Σ rᵢᵈ = 1 の根で、右のグラフに示しています。カスタム系では三つの不動点をドラッグしてください。形は変わりますが根は変わりません。比 r が 1/2 を超えて部分どうしが重なるまでは。""",
 [('Attractor','吸引集合',r"F=\bigcup_{i=1}^{m}S_i(F)"),
  ('Moran equation','モランの方程式',r"\sum_{i=1}^{m} r_i^{\,d}=1\ \Longrightarrow\ \dim F=d"),
  ('Equal ratios','比が等しい場合',r"r_i\equiv r:\ d=\frac{\log m}{\log(1/r)}")],
 r'The Sierpinski triangle is three similarities of ratio \(1/2\): \(3\cdot(1/2)^d=1\) gives \(d=\log3/\log2=1.585\). The Koch curve is four maps of ratio \(1/3\): \(d=\log4/\log3=1.262\). In the custom system with \(r=0.4\), \(d=\log3/\log2.5=1.199\), and the readout confirms \(\sum r_i^d=1.000\).',
 r'シェルピンスキーの三角形は比 \(1/2\) の相似変換三つで、\(3\cdot(1/2)^d=1\) から \(d=\log3/\log2=1.585\) です。コッホ曲線は比 \(1/3\) の写像四つで、\(d=\log4/\log3=1.262\) です。カスタム系で \(r=0.4\) なら \(d=\log3/\log2.5=1.199\) で、表示は \(\sum r_i^d=1.000\) を確認しています。',
 r'The Moran formula needs the open set condition: the images \(S_i(F)\) may touch but not overlap. For \(r>1/2\) in the custom system they overlap, the root exceeds the true dimension, and past \(r=1/\sqrt3\) it even exceeds 2. The fern is built from affine maps that squeeze differently in different directions, so it is not self-similar, no ratio \(r_i\) exists, and the lab quotes a box-count estimate instead. The chaos game also draws the invariant measure, not the set: with unequal probabilities some parts of \(F\) are visited rarely and look faint even though they belong to \(F\).',
 r'モランの公式には開集合条件が必要です。像 \(S_i(F)\) は触れてもよいが重なってはいけません。カスタム系で \(r>1/2\) にすると像が重なり、根は真の次元を上回ります。\(r=1/\sqrt3\) を超えると 2 さえ超えてしまいます。シダは方向によって異なる比率で押しつぶすアフィン写像でできているので自己相似ではなく、比 \(r_i\) が存在しません。そのためこの実験では代わりに箱数え法の推定値を示しています。またカオスゲームが描くのは集合そのものではなく不変測度です。確率が等しくないと、\(F\) に属していてもめったに訪れない部分は薄く見えます。',
 'Why does the chaos game reach the attractor from any starting point, and why are the first points discarded?','カオスゲームはなぜどの出発点からでも吸引集合にたどり着くのですか。また最初の数点を捨てるのはなぜですか？',
 r'Each map shrinks distances by at most \(r_{\max}<1\), and \(F\) is invariant, so the distance from the current point to \(F\) is multiplied by at most \(r_{\max}\) at every step: after \(n\) steps it is at most \(r_{\max}^{\,n}\) times the starting distance. The first points are therefore near \(F\) but not on it, which is why they are dropped; after twenty steps with \(r=1/2\) the error is below one part in a million, invisible in the raster.',
 r'各写像は距離を高々 \(r_{\max}<1\) 倍に縮め、\(F\) は不変なので、現在の点から \(F\) までの距離は一歩ごとに高々 \(r_{\max}\) 倍になります。\(n\) 歩後には出発時の距離の \(r_{\max}^{\,n}\) 倍以下です。したがって最初の数点は \(F\) の近くにはあっても \(F\) の上にはなく、だから捨てるのです。\(r=1/2\) で二十歩進めば誤差は百万分の一未満で、点描では見えません。',
 [c('sys','System','系',0,3,1,0,[['Sierpinski triangle','シェルピンスキーの三角形'],['Barnsley fern','バーンズリーのシダ'],['Koch curve','コッホ曲線'],['custom, three maps','カスタム、三つの写像']]),p('r','Contraction ratio r (custom system)','縮小率 r（カスタム系）',0.3,0.7,0.01,0.5),p('n','Points drawn','描く点の数',10000,60000,5000,40000)]),
L('box-counting','2. Box counting','2. 箱数え法',
 r"""Cover the plane with a grid of boxes of side ε and count the boxes N(ε) that meet the set. For a smooth curve N(ε) grows like 1/ε, for a filled region like 1/ε², and for a fractal like ε⁻ᵈ with d in between: the box-counting dimension is the slope of log N(ε) against log(1/ε).

Try: Choose a set and drag the gold point along the right-hand plot to change ε; the shaded boxes on the left are the ones being counted.

Compare the fitted slope with the theoretical dimension, and switch the fit between all scales and the fine scales to see how much the coarse boxes distort it.""",
 r"""平面を一辺 ε の箱の格子で覆い、集合に触れる箱の数 N(ε) を数えます。滑らかな曲線なら N(ε) は 1/ε のように、塗りつぶされた領域なら 1/ε² のように、フラクタルならその間の d で ε⁻ᵈ のように増えます。箱数え次元とは、log N(ε) を log(1/ε) に対して描いたときの傾きです。

試す：集合を選び、右のグラフの金色の点をドラッグして ε を変えてください。左の網掛けの箱が数えられている箱です。

フィットした傾きを理論値の次元と比べ、フィット範囲を全スケールと細かいスケールで切り替えて、粗い箱がどれだけ傾きをゆがめるかを見てください。""",
 [('Number of boxes','箱の数',r"N(\varepsilon)\sim C\,\varepsilon^{-d}"),
  ('Box-counting dimension','箱数え次元',r"\dim_B F=\lim_{\varepsilon\to0}\frac{\log N(\varepsilon)}{\log(1/\varepsilon)}"),
  ('Hausdorff dimension','ハウスドルフ次元との関係',r"\dim_H F\le\underline{\dim}_B F\le\overline{\dim}_B F")],
 r'For the Koch curve the lab counts \(N(2^{-4})=32\) and \(N(2^{-7})=461\) boxes. The least-squares slope over \(k=4,\dots,7\) is \(1.260\), against the exact \(\log4/\log3=1.2619\). Over all seven scales the slope is \(1.291\): the two coarsest grids see the curve as little more than a segment.',
 r'コッホ曲線では、この実験は \(N(2^{-4})=32\) 個と \(N(2^{-7})=461\) 個の箱を数えます。\(k=4,\dots,7\) での最小二乗の傾きは \(1.260\) で、厳密値 \(\log4/\log3=1.2619\) に近い値です。七つのスケール全体では傾きは \(1.291\) になります。最も粗い二つの格子は曲線を線分に近いものとしか見ていないからです。',
 r'A slope from seven grids is an estimate, not a limit. Every set here is a finite object: the Koch polyline has level 6, the Brownian trace 4096 steps, the triangle 40,000 points, so below their own resolution they have dimension 1 or 0 and the slope drifts if \(\varepsilon\) is pushed further. The count also depends on where the grid sits; the definition takes a limit over which this dependence disappears. Box dimension is not Hausdorff dimension: the set \(\{1,1/2,1/3,\dots\}\) has box dimension \(1/2\) and Hausdorff dimension 0.',
 r'七つの格子から得た傾きは推定値であって極限ではありません。ここにある集合はどれも有限の対象です。コッホの折れ線はレベル 6、ブラウン運動の軌跡は 4096 ステップ、三角形は 40,000 点なので、それぞれの分解能より細かいところでは次元 1 か 0 になり、\(\varepsilon\) をさらに小さくすると傾きがずれます。箱の数は格子の置き方にも依存しますが、定義の極限ではこの依存性は消えます。箱次元はハウスドルフ次元とは異なります。集合 \(\{1,1/2,1/3,\dots\}\) の箱次元は \(1/2\) で、ハウスドルフ次元は 0 です。',
 'Why does the countable set {1, 1/2, 1/3, …} have box-counting dimension 1/2?','可算集合 {1, 1/2, 1/3, …} の箱数え次元が 1/2 なのはなぜですか？',
 r'The gap between \(1/n\) and \(1/(n+1)\) is about \(1/n^2\). Once \(1/n^2<\varepsilon\), that is \(n>\varepsilon^{-1/2}\), the points are closer than a box and the whole tail \([0,\varepsilon^{1/2}]\) costs about \(\varepsilon^{-1/2}\) boxes; the \(\varepsilon^{-1/2}\) larger points need one box each. So \(N(\varepsilon)\approx2\varepsilon^{-1/2}\) and the slope is \(1/2\). Hausdorff dimension is 0 because a countable set has zero \(s\)-dimensional Hausdorff measure for every \(s>0\).',
 r'\(1/n\) と \(1/(n+1)\) の間隔はおよそ \(1/n^2\) です。\(1/n^2<\varepsilon\)、すなわち \(n>\varepsilon^{-1/2}\) になると点は箱より密に並び、尾の部分 \([0,\varepsilon^{1/2}]\) 全体でおよそ \(\varepsilon^{-1/2}\) 個の箱を要します。それより大きい \(\varepsilon^{-1/2}\) 個の点は一つずつ箱を要します。よって \(N(\varepsilon)\approx2\varepsilon^{-1/2}\) で、傾きは \(1/2\) です。ハウスドルフ次元が 0 なのは、可算集合はすべての \(s>0\) について \(s\) 次元ハウスドルフ測度が 0 だからです。',
 [c('set','Set','集合',0,3,1,0,[['Koch curve','コッホ曲線'],['Sierpinski triangle','シェルピンスキーの三角形'],['Brownian graph','ブラウン運動のグラフ'],['circle (control)','円（対照）']]),p('k','Box size ε = 2⁻ᵏ','箱の大きさ ε = 2⁻ᵏ',1,7,1,4),c('fit','Fit the slope over','傾きのフィット範囲',0,1,1,1,[['all scales, k = 1..7','全スケール、k = 1..7'],['fine scales, k = 4..7','細かいスケール、k = 4..7']])]),
L('julia-mandelbrot','3. Julia sets from the Mandelbrot set','3. マンデルブロ集合から見るジュリア集合',
 r"""For each c the map z ↦ z² + c has a filled Julia set K(c), the points whose orbits stay bounded, and its boundary, the Julia set, is where the dynamics is chaotic. The Mandelbrot set M is the set of c for which the orbit of the critical point 0 stays bounded, and that single orbit decides the topology of K(c): connected when c ∈ M, a Cantor dust when not.

Try: Drag c across the parameter plane on the left and watch K(c) recompute on the right.

Inside a bulb of M the orbit of 0 falls into an attracting cycle; the readout finds its period p and the multiplier λ = 2z₀ · 2z₁ ⋯ 2zₚ₋₁, whose modulus is below 1 exactly when the cycle attracts. Cross the boundary of M and K(c) shatters.""",
 r"""各 c について写像 z ↦ z² + c は充填ジュリア集合 K(c)、すなわち軌道が有界にとどまる点の集合をもち、その境界であるジュリア集合の上で力学は混沌的になります。マンデルブロ集合 M は、臨界点 0 の軌道が有界にとどまる c の集合です。そしてこのただ一つの軌道が K(c) の位相を決めます。c ∈ M なら連結、そうでなければカントール塵です。

試す：左のパラメータ平面で c をドラッグし、右で K(c) が計算し直される様子を見てください。

M の球根の中では 0 の軌道は吸引的周期軌道に落ち込み、表示はその周期 p と乗数 λ = 2z₀ · 2z₁ ⋯ 2zₚ₋₁ を求めます。乗数の絶対値が 1 未満であることが、周期軌道が吸引的であることそのものです。M の境界を越えると K(c) は砕け散ります。""",
 [('Quadratic map','二次写像',r"f_c(z)=z^2+c"),
  ('Filled Julia set','充填ジュリア集合',r"K_c=\{z:\ f_c^{\,n}(z)\not\to\infty\}"),
  ('Mandelbrot set','マンデルブロ集合',r"M=\{c:\ f_c^{\,n}(0)\not\to\infty\}"),
  ('Connectedness','連結性',r"K_c\ \text{connected}\iff c\in M")],
 r'At \(c=-1\) the orbit of 0 is \(0\to-1\to0\), a cycle of period 2 with multiplier \(\lambda=2\cdot0\cdot2\cdot(-1)=0\): superattracting, and \(K_{-1}\) is the connected basilica. At \(c=1\) the orbit is \(0\to1\to2\to5\), so \(|z_3|>2\) after three steps, \(1\notin M\), and \(K_1\) is a Cantor set. At the Douady rabbit \(c=-0.123+0.745i\) the readout finds period 3 with \(|\lambda|\approx0.005\).',
 r'\(c=-1\) では 0 の軌道は \(0\to-1\to0\) で、乗数 \(\lambda=2\cdot0\cdot2\cdot(-1)=0\) の周期 2 の軌道です。超吸引的で、\(K_{-1}\) は連結なバジリカです。\(c=1\) では軌道は \(0\to1\to2\to5\) となり、三歩で \(|z_3|>2\) なので \(1\notin M\) で、\(K_1\) はカントール集合です。ドゥアディの兎 \(c=-0.123+0.745i\) では、表示は周期 3 と \(|\lambda|\approx0.005\) を見つけます。',
 r'Leaving the disc \(|z|\le2\) proves escape, but staying inside for 80 or 500 steps does not prove membership: near the boundary of \(M\) and of \(K_c\) orbits linger for thousands of steps, so both rasters slightly overestimate the sets and the fine filaments of \(M\) are thicker than they are. The period finder only detects cycles that the orbit of 0 actually reaches within tolerance; at a Misiurewicz point such as \(c=i\) the orbit lands exactly on a repelling cycle, which the readout reports with \(|\lambda|>1\), while for \(c\) on the boundary of a bulb the convergence is too slow and nothing is found.',
 r'円板 \(|z|\le2\) の外へ出れば脱出が証明されますが、80 回や 500 回の反復で中にとどまっても所属の証明にはなりません。\(M\) や \(K_c\) の境界の近くでは軌道が数千回もぐずぐずと残るので、両方の点描は集合をわずかに過大に描き、\(M\) の細い糸は実際より太く見えます。周期の探索は、0 の軌道が許容誤差の範囲内で実際に到達する周期軌道しか検出しません。\(c=i\) のようなミシュレヴィッチ点では軌道は反発的周期軌道にちょうど落ち、表示は \(|\lambda|>1\) として報告します。一方、球根の境界上の \(c\) では収束が遅すぎて何も見つかりません。',
 'Why does the orbit of the single point 0 decide whether K(c) is connected?','ただ一点 0 の軌道が K(c) の連結性を決めるのはなぜですか？',
 r'Because 0 is the only critical point of \(z^2+c\). Far from the origin \(f_c\) is conjugate to \(z\mapsto z^2\), so the outside of \(K_c\) is foliated by equipotential curves that are simple closed loops as long as \(f_c\) is a covering there. Pulling a loop back through the critical value \(c\) produces a figure eight through 0. If 0 never escapes, every equipotential is a loop and their intersection, \(K_c\), is connected; if 0 escapes, some equipotential pinches at 0 and every further preimage doubles the number of pieces, leaving a Cantor set.',
 r'0 が \(z^2+c\) のただ一つの臨界点だからです。原点から遠くでは \(f_c\) は \(z\mapsto z^2\) と共役なので、\(K_c\) の外側は等ポテンシャル曲線で葉層化され、\(f_c\) がそこで被覆写像である限り各曲線は単純閉曲線です。閉曲線を臨界値 \(c\) を通して引き戻すと、0 を通る 8 の字になります。0 が決して脱出しなければすべての等ポテンシャル線は閉曲線で、その共通部分 \(K_c\) は連結です。0 が脱出すればある等ポテンシャル線が 0 でくびれ、それ以降の逆像はいずれも部分の数を倍にして、カントール集合が残ります。',
 [c('preset','Named c','名前つきの c',0,5,1,3,[['free (drag c)','自由（c をドラッグ）'],['main cardioid, c = 0','主心臓形、c = 0'],['period-2 bulb, c = −1','周期 2 の球根、c = −1'],['Douady rabbit, c = −0.123 + 0.745i','ドゥアディの兎、c = −0.123 + 0.745i'],['dendrite, c = i','樹状、c = i'],['Cantor dust, c = 0.4 + 0.4i','カントール塵、c = 0.4 + 0.4i']]),p('cr','Re c','Re c',-2.1,0.7,0.001,-0.123),p('ci','Im c','Im c',-1.2,1.2,0.001,0.745)]),
L('l-systems','4. L-systems: curves grown by rewriting','4. L システム：書き換えで育つ曲線',
 r"""Lindenmayer’s idea was to grow a shape by rewriting a string. Start from an axiom, replace every symbol at once by the rule for that symbol, and repeat; then read the result as turtle commands: F draws a unit step forward, + and − turn by a fixed angle, and brackets save and restore the turtle’s position, which is how a plant branches.

Try: Press Play to watch the turtle draw, and change the angle to see the same string give a different shape.

The Koch curve is the single rule F → F+F−−F+F with 60° turns: each step is replaced by the generator, exactly as in the iterated function system of the first experiment, so the dimension is again log 4 / log 3. The dragon curve doubles its length at every level and fills a region of the plane, dimension 2.""",
 r"""リンデンマイヤーの考えは、文字列を書き換えることで形を育てることでした。公理から始め、すべての記号を同時にその記号の規則で置き換え、これを繰り返します。そして結果をタートルの命令として読みます。F は単位長だけ前へ描き、+ と − は一定の角度だけ向きを変え、括弧はタートルの位置を保存して復元します。植物が枝分かれするのはこの仕組みです。

試す：再生を押してタートルが描く様子を見て、角度を変えると同じ文字列が違う形を与えることを確かめてください。

コッホ曲線は 60° の回転をもつただ一つの規則 F → F+F−−F+F です。各線分が生成子で置き換えられるのは最初の実験の反復関数系とまったく同じで、次元はやはり log 4 / log 3 です。ドラゴン曲線はレベルごとに長さを二倍にし、平面の領域を埋め尽くして次元 2 になります。""",
 [('Rewriting rules','書き換え規則',r"\begin{aligned}\text{Koch: }&\ {}F\to F{+}F{-}{-}F{+}F\\&\ \delta=60^\circ\\\text{dragon: }&\ {}X\to X{+}YF{+}\\&\ Y\to {-}FX{-}Y\\&\ \delta=90^\circ\end{aligned}"),
  ('Number of segments','線分の数',r"N_n=4^n,\ 2^n"),
  ('Dimension','次元',r"d=\frac{\log N}{\log(\text{scale})}")],
 r'After \(n\) levels the Koch string has \(4^n\) drawing steps and spans \(3^n\) unit lengths end to end, so the curve fits a fixed segment only after scaling by \(3^{-n}\), and \(d=\log4^n/\log3^n=1.2619\). The dragon of level \(n\) has \(2^n\) steps and its endpoints are \(\sqrt2^{\,n}\) apart: \(d=\log2^n/\log\sqrt2^{\,n}=2\). The arrowhead curve has \(3^n\) steps across a span of \(2^n\), giving the Sierpinski dimension \(\log3/\log2\).',
 r'\(n\) レベルのあとのコッホの文字列は \(4^n\) 個の描画ステップをもち、端から端まで \(3^n\) 単位長に及ぶので、曲線を一定の線分に収めるには \(3^{-n}\) 倍に縮める必要があり、\(d=\log4^n/\log3^n=1.2619\) です。レベル \(n\) のドラゴンは \(2^n\) ステップで、両端の距離は \(\sqrt2^{\,n}\) なので \(d=\log2^n/\log\sqrt2^{\,n}=2\) です。アローヘッド曲線は \(2^n\) の幅に \(3^n\) ステップをもち、シェルピンスキーの次元 \(\log3/\log2\) を与えます。',
 r'The dimension quoted is the similarity dimension, which is the box dimension only when the pieces do not overlap. The dragon’s pieces touch along whole curves, which is why it can fill area, and the plant is not self-similar at all: its rule F → FF stretches old branches while new ones sprout, so no single scaling factor exists and the readout gives only the segment count. Changing the angle away from the value the rule was designed for breaks self-similarity, and the curve may cross itself; the string is the same, only its reading changed. Levels are capped so that the drawing stays under about twenty thousand segments.',
 r'示した次元は相似次元で、部分が重ならないときに限って箱次元と一致します。ドラゴンの部分は曲線全体に沿って触れ合い、だからこそ面積を埋められます。植物はまったく自己相似ではありません。規則 F → FF は新しい枝が芽吹く間に古い枝を引き伸ばすので、単一の縮尺は存在せず、表示は線分の数だけを示します。規則が想定した値から角度を変えると自己相似性は壊れ、曲線は自分自身と交差することがあります。文字列は同じで、読み方だけが変わったのです。描画がおよそ二万線分に収まるようにレベルには上限があります。',
 'Why does the dragon curve, made of straight unit steps, have dimension 2 while the Koch curve has dimension less than 2?','単位長の直線ステップからできているドラゴン曲線の次元が 2 で、コッホ曲線の次元が 2 未満なのはなぜですか？',
 r'Both are unions of two or four scaled copies of themselves, and the dimension is fixed by how many copies and by how much they are scaled: the dragon is two copies scaled by \(1/\sqrt2\), so \(2\cdot(1/\sqrt2)^d=1\) gives \(d=2\); the Koch curve is four copies scaled by \(1/3\), \(4\cdot3^{-d}=1\), \(d=\log4/\log3\). A curve of dimension 2 must fill area, and the dragon does: its limit is a compact set with non-empty interior, tiled by copies of itself, while the Koch curve has zero area and finite dimension strictly between 1 and 2.',
 r'どちらも自分自身の縮小した写し二つまたは四つの和集合で、次元は写しの個数と縮小率で決まります。ドラゴンは \(1/\sqrt2\) 倍の写し二つなので \(2\cdot(1/\sqrt2)^d=1\) から \(d=2\)、コッホ曲線は \(1/3\) 倍の写し四つなので \(4\cdot3^{-d}=1\) から \(d=\log4/\log3\) です。次元 2 の曲線は面積を埋めなければならず、ドラゴンは実際に埋めます。その極限は内部が空でないコンパクト集合で、自分自身の写しで敷き詰められています。一方コッホ曲線の面積は 0 で、次元は 1 と 2 の間の有限の値です。',
 [c('sys','System','系',0,3,1,0,[['Koch curve','コッホ曲線'],['dragon curve','ドラゴン曲線'],['Sierpinski arrowhead','シェルピンスキーのアローヘッド'],['plant (bracketed)','植物（括弧つき）']]),p('level','Level','レベル',0,8,1,4),p('angle','Turning angle δ (degrees)','回転角 δ（度）',10,120,1,60)]),
L('newton-fractal','5. Newton’s method and its basins','5. ニュートン法とその吸引域',
 r"""Newton’s method for a polynomial p is the iteration z ↦ z − p(z)/p′(z). Started near a root it converges to that root quadratically, and one might expect the plane to be divided into three tidy regions, one per root of a cubic.

Try: Drag the roots to reshape the basins; drag the white start point and follow its orbit, which is drawn as a polyline.

It is not: the boundary between any two basins is also the boundary of the third, and it is a Julia set, a fractal along which all three colors meet at every point. For p(z) = z³ − 2z + 2 something worse happens: the orbit 0 → 1 → 0 is a superattracting cycle of Newton’s map, so an open set of starting points never reaches any root: small black islands around 0 and 1 and around all their preimages.""",
 r"""多項式 p に対するニュートン法は反復 z ↦ z − p(z)/p′(z) です。根の近くから始めればその根へ二次収束し、平面は三次式の根ごとに一つずつ、三つの整った領域に分かれると思うかもしれません。

試す：根をドラッグして吸引域を作り変えてください。白い出発点をドラッグすると、その軌道が折れ線で描かれます。

そうはなりません。どの二つの吸引域の境界も第三の吸引域の境界でもあり、それはジュリア集合、すなわちすべての点で三色が出会うフラクタルです。p(z) = z³ − 2z + 2 ではもっと悪いことが起こります。軌道 0 → 1 → 0 がニュートン写像の超吸引的周期軌道になるので、どの根にも決して到達しない出発点の開集合があります。0 と 1 のまわり、そしてそのすべての逆像のまわりの小さな黒い島です。""",
 [("Newton's map",'ニュートン写像',r"N(z)=z-\frac{p(z)}{p'(z)}"),
  ('Cubic polynomial','三次多項式',r"p(z)=(z-r_1)(z-r_2)(z-r_3)"),
  ('Superattracting roots','超吸引的な根',r"N'(r_k)=0"),
  ('Shared boundary','共通の境界',r"\partial B(r_1)=\partial B(r_2)=\partial B(r_3)=J(N)")],
 r'For \(z^3-1\) from \(z_0=1.5\): \(z_1=1.5-2.375/6.75=1.148\), \(z_2=1.018\), \(z_3=1.0003\), \(z_4=1.0000001\): the number of correct digits doubles each step. From \(z_0=-0.2\), just left of the origin, the orbit is thrown out to \(8.2\) and then walks back to 1: the real axis, apart from the preimages of 0, belongs entirely to the basin of 1, a spike between the other two basins along which their fractal fingers alternate. For \(z^3-2z+2\), \(N(0)=1\) and \(N(1)=0\) exactly.',
 r'\(z^3-1\) で \(z_0=1.5\) から始めると \(z_1=1.5-2.375/6.75=1.148\)、\(z_2=1.018\)、\(z_3=1.0003\)、\(z_4=1.0000001\) と、正しい桁数が一歩ごとに倍になります。原点のすぐ左 \(z_0=-0.2\) から始めると、軌道は \(8.2\) まで投げ出されてから 1 へ歩いて戻ります。実軸は 0 の逆像を除いてすべて 1 の吸引域に属し、他の二つの吸引域に挟まれたとげのようなもので、その両側に二つの吸引域のフラクタルな指が交互に並びます。\(z^3-2z+2\) では \(N(0)=1\) と \(N(1)=0\) がちょうど成り立ちます。',
 r'A point is colored by the root its orbit approaches within the iteration budget; near the Julia set orbits wander for many steps before settling, so the boundary is drawn slightly thick and a larger budget sharpens it. The black region of \(z^3-2z+2\) is not a rendering artifact but the basin of an attracting cycle; Newton’s method fails there for every starting point, however many iterations are allowed. Hubbard, Schleicher and Sutherland showed how to choose a fixed set of about \(1.11\,d\log^2d\) starting points, on a circle around all the roots, from which every root of every degree-\(d\) polynomial is found.',
 r'点は、反復回数の予算内で軌道が近づく根によって色分けされます。ジュリア集合の近くでは軌道は落ち着くまでに何歩もさまようので、境界はやや太く描かれ、予算を増やすと鮮明になります。\(z^3-2z+2\) の黒い領域は描画の誤りではなく吸引的周期軌道の吸引域です。そこではどの出発点からでも、何回反復を許してもニュートン法は失敗します。ハバード、シュライヒャー、サザーランドは、すべての根を囲む円周上におよそ \(1.11\,d\log^2d\) 個の出発点を固定して選べば、次数 \(d\) のどんな多項式のどの根も見つかることを示しました。',
 'Why must the boundary of one basin be the boundary of all three?','一つの吸引域の境界が三つすべての吸引域の境界でなければならないのはなぜですか？',
 r'The Julia set of \(N\) is the closure of the repelling periodic points, and on any neighborhood of a Julia point the iterates of \(N\) take every value in the plane except at most two (Montel’s theorem), so that neighborhood contains points that go to each of the three roots. Every basin boundary point is a Julia point, because on one side orbits go to one root and on the other to a different root, so no neighborhood behaves uniformly. Put together: near any boundary point of any basin, all three basins are present. This is the Wada property, impossible for three regions with smooth boundaries.',
 r'\(N\) のジュリア集合は反発的周期点の閉包で、ジュリア集合の点のどんな近傍でも \(N\) の反復は平面の高々二つを除くすべての値をとります（モンテルの定理）。よってその近傍には三つの根それぞれへ向かう点が含まれます。吸引域の境界点はどれもジュリア集合の点です。片側では軌道がある根へ向かい、反対側では別の根へ向かうので、どの近傍も一様には振る舞わないからです。合わせると、どの吸引域のどの境界点の近くにも三つの吸引域がすべて存在します。これがワダの性質で、滑らかな境界をもつ三つの領域には不可能なことです。',
 [c('preset','Polynomial','多項式',0,2,1,0,[['z³ − 1','z³ − 1'],['z³ − 2z + 2 (has an attracting cycle)','z³ − 2z + 2（吸引的周期軌道あり）'],['custom (drag the roots)','カスタム（根をドラッグ）']]),p('iter','Iteration budget','反復回数の予算',10,80,5,40),p('x0','Start point, Re z₀','出発点、Re z₀',-2,2,0.01,-0.55),p('y0','Start point, Im z₀','出発点、Im z₀',-2,2,0.01,0.3)])])
