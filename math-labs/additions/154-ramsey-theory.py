

# Addition by hand: Ramsey theory (exec'd by build.py).
add_expansion('ramsey-theory','Ramsey theory: order in large enough chaos','ラムゼー理論：十分に大きい混沌の中の秩序',r"""Ramsey theory is the study of a single phenomenon: a structure that is large enough cannot be split into a few parts without one part containing a regular substructure. Complete disorder is impossible. The model case is Ramsey's theorem of 1930. Color every edge of the complete graph \(K_n\) red or blue. For every \(s\) and \(t\) there is a least number \(R(s,t)\) such that, once \(n\ge R(s,t)\), every coloring contains a red \(K_s\) or a blue \(K_t\).

The first case is the party problem: among any six people, three are mutual acquaintances or three are mutual strangers, and five people are not enough, so \(R(3,3)=6\). Erdős and Szekeres showed in 1935 that \(R(s,t)\le\binom{s+t-2}{s-1}\), which gives \(R(k,k)<4^k\), and in 1947 Erdős proved \(R(k,k)>2^{k/2}\) by showing that a random coloring usually works, one of the first uses of the probabilistic method.

Closing the exponential gap between \(\sqrt2\) and \(4\) is one of the central problems of combinatorics: in 2023 Campos, Griffiths, Morris and Sahasrabudhe lowered the upper base below 4 for the first time, while the lower bound has not improved beyond a constant factor since 1947. Exact values are rare: \(R(4,4)=18\), and \(R(5,5)\) is known only to lie between 43 and 46.

The same principle governs the integers. Schur proved in 1916 that any finite coloring of \(1,2,\dots,n\) for large \(n\) has a monochromatic solution of \(x+y=z\), and van der Waerden proved in 1927 that it has monochromatic arithmetic progressions of any prescribed length \(k\), once \(n\ge W(r,k)\) for \(r\) colors. Szemerédi strengthened this to a density statement, and Green and Tao used that circle of ideas to find arbitrarily long progressions in the primes.

The experiments color the edges of \(K_5\) and \(K_6\) and run the pigeonhole proof of \(R(3,3)=6\) from any vertex, sample random colorings to watch Erdős's expectation argument at work, and color the integers to search, by hand and by exhaustive backtracking, for colorings that avoid monochromatic progressions.""",r"""ラムゼー理論が研究するのはただ一つの現象です。十分に大きな構造は、いくつかの部分に分けると、どれか一つの部分が必ず規則的な部分構造を含みます。完全な無秩序はありえないのです。その原型が 1930 年のラムゼーの定理です。完全グラフ \(K_n\) のすべての辺を赤か青に塗ります。どの \(s\) と \(t\) についても最小の数 \(R(s,t)\) があり、\(n\ge R(s,t)\) ならどんな塗り分けも赤い \(K_s\) か青い \(K_t\) を含みます。

最初の例はパーティー問題です。6 人いれば、互いに知り合いの 3 人か、互いに見知らぬ 3 人が必ずいて、5 人では足りないので \(R(3,3)=6\) です。エルデシュとセケレシュは 1935 年に \(R(s,t)\le\binom{s+t-2}{s-1}\) を示し、これから \(R(k,k)<4^k\) が得られます。1947 年にエルデシュは、ランダムな塗り分けがたいていうまくいくことを示して \(R(k,k)>2^{k/2}\) を証明しました。確率的方法の最初期の応用の一つです。

\(\sqrt2\) と \(4\) の間の指数的な隔たりを縮めることは組合せ論の中心的な問題で、2023 年にカンポス、グリフィス、モリス、サハスラブデが初めて上界の底を 4 未満に下げましたが、下界は 1947 年以来、定数倍を超えて改良されていません。正確な値はまれで、\(R(4,4)=18\) であり、\(R(5,5)\) は 43 以上 46 以下とわかっているだけです。

同じ原理は整数も支配します。シューアは 1916 年に、\(n\) が大きければ \(1,2,\dots,n\) をどう有限個の色で塗っても \(x+y=z\) の単色の解があることを証明し、ファン・デル・ヴェルデンは 1927 年に、\(r\) 色の場合 \(n\ge W(r,k)\) なら、指定したどんな長さ \(k\) の単色の等差数列もあることを証明しました。セメレディはこれを密度の主張に強め、グリーンとタオはその考え方を使って素数の中に任意に長い等差数列を見つけました。

ここでの実験では、\(K_5\) と \(K_6\) の辺を塗って \(R(3,3)=6\) の鳩の巣原理による証明を好きな頂点から実行し、ランダムな塗り分けを標本にとってエルデシュの期待値の議論が働く様子を見て、整数を塗って単色の等差数列を避ける塗り分けを、手で、また後戻りによる全探索で探します。""",'foundations','Graphs and complete graphs; binomial coefficients and counting; expectation of a sum of indicator variables; proof by contradiction','グラフと完全グラフ、二項係数と数え上げ、指示変数の和の期待値、背理法','S. P. Radziszowski · Small Ramsey Numbers, Electronic Journal of Combinatorics, Dynamic Survey DS1','https://www.combinatorics.org/ojs/index.php/eljc/article/view/DS1',[
L('ram-party-triangles','1. R(3,3) = 6: the party problem','1. R(3,3) = 6：パーティー問題',
 r"""Color each edge of \(K_6\) blue or orange. Pick any vertex \(v\). It has five edges, and two colors cannot share five edges with at most two each, so at least three of them, say to \(a\), \(b\), \(c\), have the same color, blue for instance.

Try: Click any edge to switch its color, and drag the gold handle to run the proof from another vertex.

Now look at the triangle \(abc\). If any of its edges is blue, that edge and the two blue edges from \(v\) form a blue triangle. If none is blue, \(abc\) is an orange triangle. Either way a monochromatic triangle appears, so \(R(3,3)\le6\).

The bound is exact: color the five sides of a pentagon blue and the five diagonals, the pentagram, orange. Each color class is a five-cycle and contains no triangle, so \(R(3,3)>5\). Up to relabelling the vertices and swapping the colors, this is the only triangle-free coloring of \(K_5\).

Goodman's identity says more than existence. If \(r_v\) and \(b_v\) are the numbers of blue and orange edges at \(v\), then a triangle that is not monochromatic has exactly two vertices at which its two edges differ in color, and \(v\) is such a corner in exactly \(r_vb_v\) triangles. Hence the number of monochromatic triangles is \(\binom n3-\tfrac12\sum_v r_vb_v\). In \(K_6\) every vertex has \(r_v+b_v=5\), so \(r_vb_v\le6\), and every coloring has at least \(20-18=2\) monochromatic triangles; two disjoint blue triangles with all the edges between them orange attain this.""",
 r"""\(K_6\) の各辺を青かオレンジに塗ります。好きな頂点 \(v\) を選びます。\(v\) には辺が 5 本あり、2 色で 5 本を各色 2 本以下に分けることはできないので、少なくとも 3 本、たとえば \(a\)、\(b\)、\(c\) への辺が同じ色、たとえば青です。

試す：辺をクリックして色を入れ替え、金色のハンドルをドラッグして別の頂点から証明を実行してください。

そこで三角形 \(abc\) を見ます。その辺のどれかが青なら、その辺と \(v\) からの 2 本の青い辺が青い三角形をなします。どれも青でなければ、\(abc\) がオレンジの三角形です。どちらにしても単色の三角形が現れるので、\(R(3,3)\le6\) です。

この上界はちょうど正しい値です。五角形の 5 辺を青に、5 本の対角線、つまり五芒星をオレンジに塗ると、どちらの色も 5 頂点の閉路で三角形を含まないので、\(R(3,3)>5\) です。頂点の付け替えと色の入れ替えを除けば、\(K_5\) の三角形のない塗り分けはこれしかありません。

グッドマンの等式は存在以上のことを述べます。\(v\) での青とオレンジの辺の本数を \(r_v\)、\(b_v\) とすると、単色でない三角形には 2 辺の色が異なる頂点がちょうど 2 つあり、\(v\) はちょうど \(r_vb_v\) 個の三角形でそのような角になります。したがって単色の三角形の個数は \(\binom n3-\tfrac12\sum_v r_vb_v\) です。\(K_6\) ではどの頂点でも \(r_v+b_v=5\) なので \(r_vb_v\le6\) となり、どの塗り分けにも少なくとも \(20-18=2\) 個の単色の三角形があります。互いに交わらない 2 つの青い三角形を作り、その間の辺をすべてオレンジにすると、ちょうど 2 個になります。""",
 [('Party problem','パーティー問題',r"R(3,3)=6"),
  ("Goodman's identity",'グッドマンの等式',r"\begin{aligned}&\#\{\text{monochromatic triangles}\}\\&\quad=\binom n3-\frac12\sum_{v}r_v\,b_v\end{aligned}"),
  ('Edges at a vertex','頂点に集まる辺',r"r_v+b_v=n-1")],
 r"In the coloring of \(K_6\) by two blue triangles \(\{1,3,5\}\), \(\{2,4,6\}\) with orange between them, every vertex has \(r_v=2\), \(b_v=3\). Goodman gives \(20-\tfrac12\cdot6\cdot6=2\), the two blue triangles. From \(v=1\) the majority color is orange, to 2, 4, 6, and the edges among 2, 4, 6 are all blue, so the proof finds the blue triangle 246.",
 r"\(K_6\) を 2 つの青い三角形 \(\{1,3,5\}\)、\(\{2,4,6\}\) とその間のオレンジで塗ると、どの頂点でも \(r_v=2\)、\(b_v=3\) です。グッドマンの等式は \(20-\tfrac12\cdot6\cdot6=2\) を与え、これが 2 つの青い三角形です。\(v=1\) からは多数派の色が 2、4、6 へのオレンジで、2、4、6 の間の辺はすべて青なので、証明は青い三角形 246 を見つけます。",
 r"\(R(3,3)=6\) is a statement about every coloring of \(K_6\), \(2^{15}=32768\) of them; the pigeonhole proof replaces checking them all. The proof needs three edges of one color at a vertex, which is why it fails in \(K_5\), where four edges can split two and two. A monochromatic triangle may exist even when the proof from a particular vertex finds a different one or none.",
 r"\(R(3,3)=6\) は \(K_6\) のすべての塗り分け、\(2^{15}=32768\) 通りについての主張で、鳩の巣原理による証明はそれらをすべて調べる代わりになります。証明にはある頂点に同じ色の辺が 3 本必要で、4 本の辺が 2 本ずつに分かれうる \(K_5\) では証明が成り立たないのはそのためです。ある頂点からの証明が別の三角形を見つけたり何も見つけなかったりしても、単色の三角形が存在することはあります。",
 'Why does every coloring of K6 have at least two monochromatic triangles, not just one?','K6 のどの塗り分けにも、単色の三角形が 1 個だけでなく少なくとも 2 個あるのはなぜですか？',
 r"By Goodman's identity the count is \(20-\tfrac12\sum_v r_vb_v\). Since \(r_v+b_v=5\), each product \(r_vb_v\) is at most \(2\cdot3=6\), so the sum is at most 36 and the count is at least \(20-18=2\).",
 r"グッドマンの等式により、個数は \(20-\tfrac12\sum_v r_vb_v\) です。\(r_v+b_v=5\) なので各積 \(r_vb_v\) は \(2\cdot3=6\) 以下で、和は 36 以下、個数は \(20-18=2\) 以上です。",
 [c('n','Graph','グラフ',5,6,1,6,[[r'\(K_5\)',r'\(K_5\)'],[r'\(K_6\)',r'\(K_6\)']]),c('pattern','Starting coloring','最初の塗り分け',0,1,1,0,[['Extremal','極値の配置'],['Random','ランダム']]),p('seed','Sample','標本',1,40,1,1),p('v',r'Vertex \(v\)',r'頂点 \(v\)',1,6,1,1)]),
L('ram-erdos-random','2. Erdős: why a random coloring usually works','2. エルデシュ：ランダムな塗り分けがたいていうまくいく理由',
 r"""To prove \(R(k,k)>n\) one must exhibit a coloring of \(K_n\) with no monochromatic \(K_k\). For large \(k\) nobody knows how to construct one that is good enough, and Erdős's idea in 1947 was not to try. Color each edge by an independent fair coin.

Try: Drag along the curve and compare it with the mean of the sampled colorings.

A fixed set of \(k\) vertices spans \(\binom k2\) edges, which all agree with probability \(2\cdot2^{-\binom k2}\). Let \(X\) be the number of monochromatic \(K_k\). It is a sum of \(\binom nk\) indicator variables, and expectation is additive even when the indicators are dependent, as they are for overlapping sets, so \(\mathbb E X=\binom nk2^{1-\binom k2}\). If this is less than 1, the integer \(X\) cannot be at least 1 for every coloring, so some coloring has \(X=0\) and \(R(k,k)>n\).

Taking \(n=\lfloor2^{k/2}\rfloor\) and \(\binom nk<n^k/k!\) gives \(\mathbb E X<2^{1+k/2}/k!\), which is below 1 for every \(k\ge3\). So \(R(k,k)>2^{k/2}\): Ramsey numbers grow exponentially. Markov's inequality says more: the fraction of colorings with \(X=0\) is at least \(1-\mathbb E X\), so when \(\mathbb E X\) is small almost every coloring works, and still no explicit one is known that comes close.

For small \(k\) the bound is weak (it gives \(R(4,4)>6\), against the true 18), but it is the right order of magnitude up to the base, and the best lower bound today is only a factor of 2 better, \(R(k,k)\ge(\sqrt2/e+o(1))\,k\,2^{k/2}\) from the local lemma. The experiment draws one random coloring with its monochromatic cliques, samples 300 colorings to show the mean settling on \(\mathbb E X\), and plots \(\mathbb E X\) against \(n\): drag along the curve to the point where it crosses 1.""",
 r"""\(R(k,k)>n\) を証明するには、単色の \(K_k\) をもたない \(K_n\) の塗り分けを示さなければなりません。大きな \(k\) では、十分よいものを構成する方法は誰も知りません。1947 年のエルデシュの発想は、構成しようとしないことでした。各辺を独立な公平な硬貨で塗ります。

試す：曲線に沿ってドラッグし、標本にとった塗り分けの平均と比べてください。

決まった \(k\) 個の頂点は \(\binom k2\) 本の辺を張り、それがすべてそろう確率は \(2\cdot2^{-\binom k2}\) です。単色の \(K_k\) の個数を \(X\) とします。これは \(\binom nk\) 個の指示変数の和で、期待値は重なり合う集合のように指示変数が独立でなくても加法的なので、\(\mathbb E X=\binom nk2^{1-\binom k2}\) です。これが 1 未満なら、整数 \(X\) がすべての塗り分けで 1 以上になることはありえないので、\(X=0\) となる塗り分けがあり、\(R(k,k)>n\) です。

\(n=\lfloor2^{k/2}\rfloor\) とし \(\binom nk<n^k/k!\) を使うと \(\mathbb E X<2^{1+k/2}/k!\) となり、これは \(k\ge3\) ならいつも 1 未満です。したがって \(R(k,k)>2^{k/2}\) で、ラムゼー数は指数的に増えます。マルコフの不等式はさらに多くを語ります。\(X=0\) となる塗り分けの割合は少なくとも \(1-\mathbb E X\) なので、\(\mathbb E X\) が小さければほとんどすべての塗り分けがうまくいきます。それでも、これに迫る具体的な塗り分けは一つも知られていません。

小さな \(k\) ではこの下界は弱く（\(R(4,4)>6\) を与えますが、真の値は 18 です）、それでも底を除けば正しい大きさで、今日の最良の下界も局所補題による \(R(k,k)\ge(\sqrt2/e+o(1))\,k\,2^{k/2}\) で、2 倍しか改良されていません。実験では、ランダムな塗り分けを 1 つ描いてその単色のクリークを示し、300 個の塗り分けを標本にとって平均が \(\mathbb E X\) に落ち着く様子を見せ、\(\mathbb E X\) を \(n\) に対して描きます。曲線に沿ってドラッグし、1 を横切る点を探してください。""",
 [('Expected number','期待値',r"\mathbb E\,\#\{\text{monochromatic }K_k\}=\binom nk2^{1-\binom k2}"),
  ('Good coloring exists','よい塗り分けの存在',r"\begin{aligned}&\binom nk2^{1-\binom k2}<1\\&\quad\Rightarrow\ R(k,k)>n\end{aligned}"),
  ('Two exponential bounds','二つの指数的な評価',r"2^{k/2}<R(k,k)<4^k")],
 r"For \(k=4\): \(\binom 64\,2^{-5}=15/32<1\), so some coloring of \(K_6\) has no monochromatic \(K_4\), but \(\binom 74\,2^{-5}=35/32>1\), so the argument stops at \(R(4,4)>6\). For \(k=10\): \(n=32\) gives \(\binom{32}{10}2^{-44}\approx 3.7\times10^{-6}\), so more than 99.999% of colorings of \(K_{32}\) avoid a monochromatic \(K_{10}\).",
 r"\(k=4\) では \(\binom 64\,2^{-5}=15/32<1\) なので、単色の \(K_4\) をもたない \(K_6\) の塗り分けがありますが、\(\binom 74\,2^{-5}=35/32>1\) なので、議論は \(R(4,4)>6\) で止まります。\(k=10\) では \(n=32\) で \(\binom{32}{10}2^{-44}\approx 3.7\times10^{-6}\) となるので、\(K_{32}\) の塗り分けの 99.999% 以上が単色の \(K_{10}\) を避けます。",
 r"\(\mathbb E X\ge1\) does not mean that every coloring has a monochromatic \(K_k\): the expectation can be large because a few colorings have very many. The argument is an existence proof and names no coloring. The 300 samples are random, so their mean is only close to \(\mathbb E X\), within a few standard errors.",
 r"\(\mathbb E X\ge1\) だからといって、どの塗り分けにも単色の \(K_k\) があるわけではありません。少数の塗り分けが非常に多くもつために期待値が大きくなることもあります。この議論は存在証明であり、どの塗り分けも名指ししません。300 個の標本はランダムなので、その平均は \(\mathbb E X\) に近いだけで、標準誤差の数倍の範囲に収まります。",
 'Why is the expected number of monochromatic K_k exactly C(n,k) 2^{1-C(k,2)} although overlapping cliques are dependent?','重なり合うクリークは独立でないのに、単色の K_k の個数の期待値がちょうど C(n,k) 2^{1-C(k,2)} になるのはなぜですか？',
 r"The count is a sum of one indicator per \(k\)-set, and the expectation of a sum is the sum of the expectations whatever the dependence. Each indicator has expectation \(2^{1-\binom k2}\), and there are \(\binom nk\) of them.",
 r"個数は \(k\) 個の集合ごとの指示変数の和で、和の期待値は依存関係によらず期待値の和です。各指示変数の期待値は \(2^{1-\binom k2}\) で、それが \(\binom nk\) 個あります。",
 [p('k',r'Clique size \(k\)',r'クリークの大きさ \(k\)',3,5,1,4),p('n',r'Vertices \(n\)',r'頂点数 \(n\)',4,30,1,8),p('seed','Sample','標本',1,40,1,1)]),
L('ram-arithmetic-progressions','3. Van der Waerden: monochromatic progressions','3. ファン・デル・ヴェルデン：単色の等差数列',
 r"""Color the integers \(1,2,\dots,n\) blue and orange. Van der Waerden's theorem says that for every \(k\) there is a least \(W(2,k)\) such that, once \(n\ge W(2,k)\), every coloring contains a monochromatic arithmetic progression \(a,a+d,\dots,a+(k-1)d\) with \(d\ge1\). For three terms the threshold is \(W(2,3)=9\).

Try: Click numbers to recolor them and hunt for a long progression-free coloring, run the search, and watch the number of surviving colorings climb and then collapse to zero.

The coloring \(\{1,2,5,6\}\) blue and \(\{3,4,7,8\}\) orange of \(1,\dots,8\) has no monochromatic three-term progression, and a short case analysis shows that no coloring of \(1,\dots,9\) avoids one. A computer makes the case analysis mechanical: color \(1,2,3,\dots\) in turn and back up as soon as the newest number completes a monochromatic progression ending there. Every branch of this search dies at depth 9 after 158 steps; for four terms it dies at depth 35 after 40702 steps, which proves \(W(2,4)\le35\), while the colorings of \(1,\dots,34\) it finds show \(W(2,4)=35\).

The known values stop soon after: \(W(2,5)=178\) and \(W(2,6)=1132\), found by large computations, and the best general upper bound, due to Gowers, is a tower of five exponentials. The theorem also has a density form, Szemerédi's theorem: any set of integers of positive upper density contains arbitrarily long progressions, so it is not the coloring but the size of one color class that forces the pattern. Schur's theorem is the analogue for the equation \(x+y=z\): every two-coloring of \(1,\dots,5\) has a monochromatic solution, but \(\{1,4\}\), \(\{2,3\}\) shows four is not enough.""",
 r"""整数 \(1,2,\dots,n\) を青とオレンジに塗ります。ファン・デル・ヴェルデンの定理は、どの \(k\) にも最小の \(W(2,k)\) があり、\(n\ge W(2,k)\) ならどの塗り分けにも \(d\ge1\) の単色の等差数列 \(a,a+d,\dots,a+(k-1)d\) が含まれることを述べます。3 項の場合、境目は \(W(2,3)=9\) です。

試す：数をクリックして塗り直し、等差数列のない長い塗り分けを探し、探索を実行して、残る塗り分けの数が増えてからゼロに落ちる様子を見てください。

\(1,\dots,8\) を \(\{1,2,5,6\}\) は青、\(\{3,4,7,8\}\) はオレンジと塗ると単色の 3 項等差数列はなく、短い場合分けで、\(1,\dots,9\) のどの塗り分けもそれを避けられないことがわかります。コンピュータを使えば場合分けは機械的になります。\(1,2,3,\dots\) を順に塗り、新しい数がそこで終わる単色の等差数列を完成させたらすぐに引き返します。この探索のすべての枝は 158 ステップで深さ 9 で行き止まりになります。4 項では 40702 ステップで深さ 35 で行き止まりになり、これが \(W(2,4)\le35\) の証明で、探索が見つける \(1,\dots,34\) の塗り分けが \(W(2,4)=35\) を示します。

既知の値はすぐに尽きます。大規模な計算で求められた \(W(2,5)=178\) と \(W(2,6)=1132\) のあとはわかっておらず、一般の最良の上界はガワーズによる 5 段の指数の塔です。この定理には密度版のセメレディの定理もあります。上側密度が正の整数の集合は任意に長い等差数列を含みます。つまりパターンを強制するのは塗り分けそのものではなく、一つの色の集合の大きさです。方程式 \(x+y=z\) についての類似がシューアの定理で、\(1,\dots,5\) のどの 2 色の塗り分けにも単色の解がありますが、\(\{1,4\}\)、\(\{2,3\}\) は 4 では足りないことを示します。""",
 [("Van der Waerden's theorem",'ファン・デル・ヴェルデンの定理',r"\begin{aligned}&n\ge W(2,k)\ \Rightarrow\ \exists\,a,d\ge1:\\&\ a,\,a+d,\,\dots,\,a+(k-1)d\\&\ \text{monochromatic}\end{aligned}"),
  ('Known thresholds','知られている境目',r"\begin{aligned}W(2,3)&=9\\W(2,4)&=35\end{aligned}")],
 r"Suppose \(1,\dots,9\) has no monochromatic three-term progression. If 4 and 6 share a color, say blue, then 5, 2 and 8 are orange (from 4, 5, 6 and 2, 4, 6 and 4, 6, 8), and 2, 5, 8 is orange. So say 4 is blue and 6 orange. If 5 is blue, then 3 is orange (3, 4, 5), 9 blue (3, 6, 9), 1 orange (1, 5, 9), 2 blue (1, 2, 3), 8 orange (2, 5, 8), 7 blue (6, 7, 8), and 5, 7, 9 is blue. If 5 is orange, then 7 is blue (5, 6, 7), 1 orange (1, 4, 7), 9 blue (1, 5, 9), 8 orange (7, 8, 9), 2 blue (2, 5, 8), 3 orange (2, 3, 4), and 1, 3, 5 is orange. Every case closes.",
 r"\(1,\dots,9\) に単色の 3 項等差数列がないとします。4 と 6 が同じ色、たとえば青なら、（4、5、6 と 2、4、6 と 4、6、8 から）5、2、8 はオレンジで、2、5、8 がオレンジになります。そこで 4 を青、6 をオレンジとします。5 が青なら、3 はオレンジ（3、4、5）、9 は青（3、6、9）、1 はオレンジ（1、5、9）、2 は青（1、2、3）、8 はオレンジ（2、5、8）、7 は青（6、7、8）となり、5、7、9 が青になります。5 がオレンジなら、7 は青（5、6、7）、1 はオレンジ（1、4、7）、9 は青（1、5、9）、8 はオレンジ（7、8、9）、2 は青（2、5、8）、3 はオレンジ（2、3、4）となり、1、3、5 がオレンジになります。どの場合も矛盾します。",
 r"A progression must have \(d\ge1\) and all its terms inside \(\{1,\dots,n\}\); the terms need not be adjacent. A coloring with period \(p\) always contains monochromatic progressions of difference \(p\) once \(n\ge(k-1)p+1\), so extremal colorings are never simply periodic. The counts on the right are exact, from the same exhaustive search.",
 r"等差数列では \(d\ge1\) で、すべての項が \(\{1,\dots,n\}\) に入っている必要があります。項が隣り合っている必要はありません。周期 \(p\) の塗り分けは、\(n\ge(k-1)p+1\) になると公差 \(p\) の単色の等差数列を必ず含むので、極値の塗り分けが単純に周期的になることはありません。右の個数は同じ全探索による正確な値です。",
 'Why can no coloring of 1, ..., 9 avoid a monochromatic three-term progression, when 1, ..., 8 can?','1, ..., 8 ではできるのに、1, ..., 9 のどの塗り分けも単色の 3 項等差数列を避けられないのはなぜですか？',
 r"The exhaustive search colors \(1,\dots,9\) in order and abandons a branch as soon as a monochromatic progression closes; all \(2^9\) colorings are covered, and every branch dies by 9. For 8, it finds six colorings, such as \(\{1,2,5,6\}\) blue and \(\{3,4,7,8\}\) orange.",
 r"全探索は \(1,\dots,9\) を順に塗り、単色の等差数列が閉じたらすぐにその枝を捨てます。\(2^9\) 通りの塗り分けがすべて調べられ、どの枝も 9 までに行き止まりになります。8 では、\(\{1,2,5,6\}\) を青、\(\{3,4,7,8\}\) をオレンジにするものなど 6 通りが見つかります。",
 [c('k','Progression length','等差数列の長さ',3,4,1,3,[[r'\(k=3\)',r'\(k=3\)'],[r'\(k=4\)',r'\(k=4\)']]),p('n',r'Numbers \(n\)',r'数の個数 \(n\)',3,36,1,9),c('pattern','Starting coloring','最初の塗り分け',0,2,1,0,[['Extremal','極値の配置'],['Random','ランダム'],['Alternating','交互']]),p('seed','Sample','標本',1,40,1,1)])])
