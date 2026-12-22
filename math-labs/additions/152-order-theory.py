
# Addition by hand: order and lattices (exec'd by build.py). Lab 2 is 3D.
add_expansion('order-theory',"Order and lattices: posets, Zorn's lemma and Boolean algebras",'順序と束：半順序集合・ツォルンの補題・ブール代数',r"""A partial order on a set \(P\) is a relation \(\le\) that is reflexive, antisymmetric and transitive. Unlike the order of the real line it may leave pairs incomparable: the subsets of a set ordered by inclusion, the divisors of a number ordered by divisibility, the points of the plane ordered coordinatewise, and the partitions of a set ordered by refinement are all posets in which some pairs are not comparable. A finite poset is drawn as a Hasse diagram, with an edge from \(x\) up to \(y\) whenever \(y\) covers \(x\), that is \(x<y\) with nothing in between.

Two kinds of subset organize the theory. A chain is totally ordered; an antichain has no two comparable elements. Dilworth's theorem says that the fewest chains covering a finite poset equals the size of its largest antichain, and Mirsky's theorem says, dually, that the fewest antichains equals the size of its longest chain. For infinite posets the basic existence tool is Zorn's lemma: if every chain has an upper bound, there is a maximal element. It is equivalent to the axiom of choice and is what produces bases of arbitrary vector spaces, maximal ideals and algebraic closures.

A lattice is a poset in which every two elements \(x,y\) have a greatest lower bound, the meet \(x\wedge y\), and a least upper bound, the join \(x\vee y\). In the divisors of \(n\) these are the gcd and the lcm; in the subsets of a set they are intersection and union. A lattice is distributive when \(x\wedge(y\vee z)=(x\wedge y)\vee(x\wedge z)\), and the theorems of Dedekind and Birkhoff say exactly what blocks this: a pentagon \(N_5\) inside makes the weaker modular law fail, and a diamond \(M_3\) breaks distributivity while keeping modularity.

A Boolean algebra is a distributive lattice with a least and greatest element in which every element has a complement, the abstract form of the algebra of sets and of propositional logic. Every finite poset also carries a Möbius function \(\mu\) that inverts summation over intervals, and on the Boolean lattice it is the inclusion and exclusion principle.

The experiments draw Hasse diagrams of divisor lattices and of the two forbidden lattices, build the Boolean lattice as a cube in space and run Möbius inversion on it, and cover a poset of points by chains and antichains.""",r"""集合 \(P\) 上の半順序とは、反射的・反対称的・推移的な関係 \(\le\) のことです。実数直線の順序と違い、比較できない組が残ってもかまいません。包含で順序づけた集合の部分集合、整除で順序づけた数の約数、座標ごとに順序づけた平面の点、細分で順序づけた集合の分割は、どれも比較できない組をもつ半順序集合です。有限の半順序集合はハッセ図で描きます。\(y\) が \(x\) を被覆する、つまり \(x<y\) でその間に何もないときに、\(x\) から \(y\) へ上向きの辺を引きます。

理論を組み立てるのは 2 種類の部分集合です。鎖は全順序づけられた部分集合で、反鎖はどの 2 元も比較できない部分集合です。ディルワースの定理は、有限の半順序集合を覆う鎖の最小本数が最大の反鎖の大きさに等しいことを述べ、双対的にミルスキーの定理は、反鎖の最小個数が最長の鎖の長さに等しいことを述べます。無限の半順序集合で基本となる存在定理がツォルンの補題です。どの鎖も上界をもつなら、極大元が存在します。これは選択公理と同値で、任意のベクトル空間の基底、極大イデアル、代数閉包を生み出すのはこの補題です。

束とは、どの 2 元 \(x,y\) にも最大下界である交わり \(x\wedge y\) と最小上界である結び \(x\vee y\) がある半順序集合です。\(n\) の約数ではこれらは最大公約数と最小公倍数で、集合の部分集合では共通部分と和集合です。\(x\wedge(y\vee z)=(x\wedge y)\vee(x\wedge z)\) が成り立つ束を分配束といい、デデキントとバーコフの定理は、何がこれを妨げるのかを正確に述べています。内部に五角形 \(N_5\) があると、より弱いモジュラー律が成り立たなくなり、ダイヤモンド \(M_3\) があるとモジュラー性を保ったまま分配性が壊れます。

ブール代数は、最小元と最大元をもち、すべての元に補元がある分配束で、集合の代数や命題論理を抽象化したものです。有限の半順序集合にはメビウス関数 \(\mu\) もあり、区間上の和を逆にたどります。ブール束の上ではそれが包除原理です。

ここでの実験では、約数の束と 2 つの禁止された束のハッセ図を描き、ブール束を空間内の立方体として組み立ててその上でメビウス反転を行い、点からなる半順序集合を鎖と反鎖で覆います。""",'foundations','Sets, relations and functions; divisibility, gcd and lcm; finite sums and binomial coefficients; proof by induction','集合・関係・写像、整除性・最大公約数・最小公倍数、有限和と二項係数、帰納法による証明','R. P. Stanley · Enumerative Combinatorics, Volume 1, Chapter 3: Partially Ordered Sets (MIT)','https://math.mit.edu/~rstan/ec/',[
L('ord-divisor-lattice','1. Hasse diagrams: distributive lattices and the two forbidden ones','1. ハッセ図：分配束と 2 つの禁止された束',
 r"""The divisors of \(n\), ordered by divisibility, form the lattice \(D(n)\). Its meet is the gcd and its join is the lcm, and in the Hasse diagram the elements at height \(k\) are the divisors with \(k\) prime factors counted with multiplicity.

Try: Drag the handles \(x\), \(y\), \(z\) onto elements and compare the two sides of the distributive law.

Writing \(n=p_1^{e_1}\cdots p_r^{e_r}\), a divisor is a vector of exponents with \(0\le a_i\le e_i\), so \(D(n)\) is a product of \(r\) chains: a rectangle for two primes, a box for three, and a cube when \(n\) is a product of three distinct primes. The gcd and the lcm take the minimum and the maximum in every coordinate, and because \(\min(a,\max(b,c))=\max(\min(a,b),\min(a,c))\) every divisor lattice is distributive.

Not every lattice is. In the diamond \(M_3\), three elements \(a,b,c\) share all their pairwise joins and meets, and \(a\wedge(b\vee c)=a\) while \((a\wedge b)\vee(a\wedge c)=\hat0\). In the pentagon \(N_5\), with \(a<c\) and \(b\) beside them, even the modular law \(x\le z\Rightarrow x\vee(y\wedge z)=(x\vee y)\wedge z\) fails.

Dedekind proved that a lattice is modular exactly when it contains no copy of \(N_5\) as a sublattice, and Birkhoff that it is distributive exactly when it contains neither \(N_5\) nor \(M_3\). Both obstructions occur in nature: the subspaces of a vector space form a modular lattice that contains diamonds (three lines in a plane), and the partitions of a four-element set form a lattice that contains a pentagon.

For divisor lattices the second view shows Birkhoff's representation: every finite distributive lattice is the lattice of down-sets of its join-irreducible elements, which in \(D(n)\) are the prime powers.""",
 r"""\(n\) の約数を整除で順序づけると束 \(D(n)\) になります。交わりは最大公約数、結びは最小公倍数で、ハッセ図の高さ \(k\) にある元は、重複を込めて \(k\) 個の素因数をもつ約数です。

試す：ハンドル \(x\)、\(y\)、\(z\) を元の上へドラッグし、分配法則の両辺を比べてください。

\(n=p_1^{e_1}\cdots p_r^{e_r}\) と書くと、約数は \(0\le a_i\le e_i\) を満たす指数のベクトルなので、\(D(n)\) は \(r\) 本の鎖の積です。素数が 2 つなら長方形、3 つなら箱で、\(n\) が相異なる 3 つの素数の積なら立方体になります。最大公約数と最小公倍数は各座標で最小値と最大値をとり、\(\min(a,\max(b,c))=\max(\min(a,b),\min(a,c))\) なので、どの約数の束も分配束です。

すべての束がそうとは限りません。ダイヤモンド \(M_3\) では、3 つの元 \(a,b,c\) のどの 2 つの結びも交わりもそれぞれ等しく、\(a\wedge(b\vee c)=a\) ですが \((a\wedge b)\vee(a\wedge c)=\hat0\) です。\(a<c\) とその横の \(b\) からなる五角形 \(N_5\) では、モジュラー律 \(x\le z\Rightarrow x\vee(y\wedge z)=(x\vee y)\wedge z\) さえ成り立ちません。

デデキントは、束がモジュラーであるのは \(N_5\) を部分束として含まないときちょうどであることを、バーコフは、分配的であるのは \(N_5\) も \(M_3\) も含まないときちょうどであることを証明しました。どちらの障害も自然に現れます。ベクトル空間の部分空間はモジュラー束をなしますが、ダイヤモンド（平面内の 3 本の直線）を含み、4 元集合の分割は五角形を含む束をなします。

約数の束では、2 つ目の図がバーコフの表現定理を示します。有限の分配束はどれも、その結び既約元の下方集合のなす束であり、\(D(n)\) では結び既約元は素数べきです。""",
 [('Meet and join of divisors','約数の交わりと結び',r"\begin{aligned}x\wedge y&=\gcd(x,y)\\x\vee y&=\operatorname{lcm}(x,y)\ \text{in } D(n)\end{aligned}"),
  ('Distributive law','分配法則',r"\begin{aligned}&x\wedge(y\vee z)=(x\wedge y)\vee(x\wedge z)\\&\quad\iff N_5,M_3\not\hookrightarrow L\end{aligned}"),
  ("Birkhoff's representation",'バーコフの表現',r"L\cong\mathcal O(J(L))")],
 r"In \(D(60)\), take \(x=4\), \(y=15\), \(z=6\). Then \(y\vee z=\operatorname{lcm}(15,6)=30\) and \(x\wedge30=\gcd(4,30)=2\), while \(x\wedge y=1\), \(x\wedge z=2\) and \(1\vee2=2\): both sides are 2. In the pentagon with \(x=c\), \(y=a\), \(z=b\) the two sides are \(c\wedge\hat1=c\) and \(a\vee\hat0=a\), which differ.",
 r"\(D(60)\) で \(x=4\)、\(y=15\)、\(z=6\) とします。\(y\vee z=\operatorname{lcm}(15,6)=30\)、\(x\wedge30=\gcd(4,30)=2\) で、一方 \(x\wedge y=1\)、\(x\wedge z=2\)、\(1\vee2=2\) なので、両辺とも 2 です。五角形で \(x=c\)、\(y=a\)、\(z=b\) とすると、両辺は \(c\wedge\hat1=c\) と \(a\vee\hat0=a\) で、異なります。",
 r"A sublattice must keep the meets and joins of the big lattice, not just its order: five elements that look like a pentagon in the Hasse diagram are a sublattice only if their meets and joins computed in \(L\) stay among them. The diagram is laid out by rank; in a lattice that is not graded, such as \(N_5\), heights are lengths of longest chains from the bottom. One inequality of the distributive law, \((x\wedge y)\vee(x\wedge z)\le x\wedge(y\vee z)\), holds in every lattice.",
 r"部分束は、大きな束の順序だけでなく交わりと結びも保たなければなりません。ハッセ図で五角形に見える 5 つの元が部分束になるのは、\(L\) で計算した交わりと結びがその中にとどまるときだけです。図は階数で配置しています。\(N_5\) のように次数付きでない束では、高さは最小元からの最長の鎖の長さです。分配法則の片方の不等式 \((x\wedge y)\vee(x\wedge z)\le x\wedge(y\vee z)\) は、どの束でも成り立ちます。",
 'Is the lattice of subspaces of a vector space distributive?','ベクトル空間の部分空間の束は分配的ですか？',
 r"Not once the dimension is at least 2. Three distinct lines \(a,b,c\) in a plane have pairwise joins equal to the plane and pairwise meets equal to \(0\), so they form a diamond: \(a\wedge(b\vee c)=a\) but \((a\wedge b)\vee(a\wedge c)=0\). The lattice is modular, since it contains no pentagon.",
 r"次元が 2 以上なら分配的ではありません。平面内の相異なる 3 本の直線 \(a,b,c\) は、どの 2 本の結びも平面全体、どの 2 本の交わりも \(0\) なので、ダイヤモンドをなします。\(a\wedge(b\vee c)=a\) ですが \((a\wedge b)\vee(a\wedge c)=0\) です。五角形を含まないので、この束はモジュラーです。",
 [c('lat','Lattice','束',0,4,1,0,[[r'Divisors \(D(n)\)',r'約数 \(D(n)\)'],[r'Diamond \(M_3\)',r'ダイヤモンド \(M_3\)'],[r'Pentagon \(N_5\)',r'五角形 \(N_5\)'],[r'Partitions \(\Pi_4\)',r'分割 \(\Pi_4\)'],[r'Subspaces of \(\mathbb F_2^3\)',r'\(\mathbb F_2^3\) の部分空間']]),p('n',r'\(n\) for \(D(n)\)',r'\(D(n)\) の \(n\)',2,360,1,60)]),
L('ord-boolean-cube','2. The Boolean lattice as a cube: Möbius inversion','2. 立方体としてのブール束：メビウス反転',
 r"""The subsets of an \(n\)-element set, ordered by inclusion, form the Boolean lattice \(B_n\). Each subset is a vertex of the \(n\)-dimensional cube \(\{0,1\}^n\), its rank is its size, and the Hasse diagram is the cube's edge graph, stood on the empty set with the full set on top: for \(n=3\) an ordinary cube balanced on a corner, for \(n=4\) a tesseract projected into space.

Try: Drag the gold handle to any vertex: the interval above it lights up as a smaller cube, its balls colored by the sign of \(\mu\), and the grid of integers beside it shows the cells that the alternating sum counts.

Meets and joins are intersections and unions, every subset has its complement, and \(B_n\) is the pattern for all the others: every finite Boolean algebra is isomorphic to one of them.

Every finite poset has a Möbius function, defined by \(\mu(S,S)=1\) and \(\sum_{S\le U\le T}\mu(S,U)=0\) for \(S<T\). It inverts summation over intervals: if \(g(S)=\sum_{T\ge S}f(T)\) for all \(S\), then \(f(S)=\sum_{T\ge S}\mu(S,T)\,g(T)\). On the Boolean lattice \(\mu(S,T)=(-1)^{|T\setminus S|}\), because every interval \([S,T]\) is itself a Boolean lattice, a product of two-element chains, and \(\mu\) multiplies over products.

The experiment makes this concrete with the first three or four primes. For a set \(T\) of primes let \(d_T\) be their product. The integers from 1 to \(N\) divisible by every prime of \(T\) number \(g(T)=\lfloor N/d_T\rfloor\), and \(g(S)\) is the sum over \(T\supseteq S\) of the number \(f(T)\) of integers whose set of prime divisors among the chosen primes is exactly \(T\). Möbius inversion recovers \(f(S)\) as an alternating sum over the interval above \(S\). At \(S=\varnothing\) this is the inclusion and exclusion principle, and at \(N=30\) with the primes 2, 3, 5 it gives \(\varphi(30)=8\).""",
 r"""\(n\) 元集合の部分集合を包含で順序づけると、ブール束 \(B_n\) になります。各部分集合は \(n\) 次元立方体 \(\{0,1\}^n\) の頂点で、階数はその大きさ、ハッセ図は立方体の辺のグラフです。空集合を下に、全体集合を上にして立てると、\(n=3\) では頂点で立つふつうの立方体、\(n=4\) では空間へ射影した 4 次元立方体になります。

試す：金色のハンドルを好きな頂点へドラッグしてください。その上の区間が小さな立方体として光り、球は \(\mu\) の符号で色分けされ、隣の整数の格子には交代和が数えるマスが示されます。

交わりと結びは共通部分と和集合で、どの部分集合にも補集合があり、\(B_n\) はほかのすべての手本になります。有限のブール代数はどれもこのどれかと同型です。

有限の半順序集合にはメビウス関数があり、\(\mu(S,S)=1\) と、\(S<T\) について \(\sum_{S\le U\le T}\mu(S,U)=0\) で定まります。これは区間上の和を逆にします。すべての \(S\) で \(g(S)=\sum_{T\ge S}f(T)\) なら、\(f(S)=\sum_{T\ge S}\mu(S,T)\,g(T)\) です。ブール束では \(\mu(S,T)=(-1)^{|T\setminus S|}\) です。どの区間 \([S,T]\) もそれ自体がブール束、つまり 2 元の鎖の積であり、\(\mu\) は積について乗法的だからです。

実験では、最初の 3 つまたは 4 つの素数でこれを具体的にします。素数の集合 \(T\) に対して、その積を \(d_T\) とします。1 から \(N\) までの整数で \(T\) のすべての素数で割り切れるものは \(g(T)=\lfloor N/d_T\rfloor\) 個あり、\(g(S)\) は、選んだ素数のうちで割り切る素数の集合がちょうど \(T\) である整数の個数 \(f(T)\) を、\(T\supseteq S\) にわたって足したものです。メビウス反転は \(f(S)\) を \(S\) より上の区間での交代和として取り戻します。\(S=\varnothing\) のときがまさに包除原理で、素数 2、3、5 と \(N=30\) では \(\varphi(30)=8\) を与えます。""",
 [('Möbius function','メビウス関数',r"\mu(S,T)=(-1)^{|T\setminus S|}\ (S\subseteq T)"),
  ('Möbius inversion','メビウス反転',r"\begin{aligned}&g(S)=\sum_{T\supseteq S}f(T)\\&\quad\iff f(S)=\sum_{T\supseteq S}\mu(S,T)\,g(T)\end{aligned}"),
  ('Inclusion and exclusion','包除原理',r"\begin{aligned}&\#\{k\le N:\ p\nmid k\ \forall p\}\\&\quad=\sum_{T}(-1)^{|T|}\Big\lfloor\frac{N}{d_T}\Big\rfloor\end{aligned}")],
 r"With the primes 2, 3, 5 and \(N=100\): \(100-50-33-20+16+10+6-3=26\) integers up to 100 are divisible by none of them. With \(S=\{2\}\): \(50-16-10+3=27\) are even but divisible by neither 3 nor 5. A direct count agrees in both cases.",
 r"素数 2、3、5 と \(N=100\) では、\(100-50-33-20+16+10+6-3=26\) 個の整数がどれでも割り切れません。\(S=\{2\}\) では、\(50-16-10+3=27\) 個が偶数で、3 でも 5 でも割り切れません。どちらも直接数えた結果と一致します。",
 r"The four-dimensional cube cannot sit in space without distortion: the model is one projection, in which height is still the size of the subset but some edges cross and lengths differ. Inclusion and exclusion needs the events to be indexed by a Boolean lattice; on other posets the same inversion holds with their own Möbius function, which for divisibility is the number-theoretic \(\mu(n)\).",
 r"4 次元立方体は、ゆがめずに空間へ置くことはできません。この模型は一つの射影で、高さは部分集合の大きさのままですが、交差する辺があり、長さもそろっていません。包除原理では事象がブール束で添え字づけられている必要があります。ほかの半順序集合でも、それぞれのメビウス関数を使えば同じ反転が成り立ち、整除関係では数論のメビウス関数 \(\mu(n)\) になります。",
 'Why does inclusion and exclusion count each integer divisible by at least one of the primes exactly zero times?','包除原理で、素数の少なくとも 1 つで割り切れる整数がちょうど 0 回数えられるのはなぜですか？',
 r"An integer whose set of prime divisors among the chosen primes is \(U\neq\varnothing\) is counted in \(\lfloor N/d_T\rfloor\) for every \(T\subseteq U\), with sign \((-1)^{|T|}\). The total is \(\sum_{T\subseteq U}(-1)^{|T|}=(1-1)^{|U|}=0\), which is the defining property of the Möbius function on \([\varnothing,U]\).",
 r"選んだ素数のうちで割り切る素数の集合が \(U\neq\varnothing\) である整数は、\(T\subseteq U\) を満たすすべての \(T\) の \(\lfloor N/d_T\rfloor\) で、符号 \((-1)^{|T|}\) つきで数えられます。合計は \(\sum_{T\subseteq U}(-1)^{|T|}=(1-1)^{|U|}=0\) で、これは \([\varnothing,U]\) 上のメビウス関数を定める性質そのものです。",
 [c('np','Primes','素数',0,1,1,0,[['2, 3, 5','2、3、5'],['2, 3, 5, 7','2、3、5、7']]),p('N',r'Range \(N\)',r'範囲 \(N\)',1,300,1,100),p('S',r'Subset \(S\) (bit mask)',r'部分集合 \(S\)（ビット表示）',0,15,1,0)]),
L('ord-chains-antichains','3. Chains and antichains: Dilworth, Mirsky and Zorn','3. 鎖と反鎖：ディルワース・ミルスキー・ツォルン',
 r"""Order points of the plane by \((x,y)\le(x',y')\) when \(x\le x'\) and \(y\le y'\). A chain is then a run of points climbing to the upper right, an antichain a run descending to the lower right, and for the points \((i,\sigma(i))\) of a permutation they are its increasing and decreasing subsequences.

Try: Drag the points and watch both decompositions change, then press Play to see the chains glued together.

Two numbers measure a finite poset: its height \(h\), the size of a longest chain, and its width \(w\), the size of a largest antichain. Mirsky's theorem: the poset splits into \(h\) antichains and no fewer. The proof is a construction: give each element the level \(\ell(p)\), the size of the longest chain ending at \(p\); two elements on the same level are incomparable, so levels are antichains, and a longest chain meets each of the \(h\) levels once.

Dilworth's theorem is the dual and lies deeper: the poset splits into \(w\) chains and no fewer. Fewer is impossible because no chain holds two points of an antichain. To build \(w\) chains, join \(p\) to \(q\) for each pair of a matching in the bipartite graph of strict comparabilities \(p<q\); each matched pair glues two chains into one, so a maximum matching of size \(m\) leaves \(n-m\) chains, and König's theorem on bipartite graphs produces an antichain of exactly that size.

The experiment computes both decompositions live as you drag the points, and Play replays the gluing. Together the theorems give \(n\le w\,h\), hence the Erdős–Szekeres theorem: any \((r-1)(s-1)+1\) distinct numbers contain an increasing run of length \(r\) or a decreasing run of length \(s\).

Zorn's lemma is about the top of the picture. In a finite poset every chain has a largest element, and climbing ends at a maximal element (the teal rings: the Pareto front). In an infinite poset in which every chain has an upper bound, the climb may need to pass through infinitely many stages, and Zorn's lemma, equivalent to the axiom of choice, guarantees that a maximal element exists all the same.""",
 r"""平面の点に、\(x\le x'\) かつ \(y\le y'\) のとき \((x,y)\le(x',y')\) という順序を入れます。すると鎖は右上へ登っていく点の列、反鎖は右下へ下っていく点の列で、置換の点 \((i,\sigma(i))\) では、それぞれ増加部分列と減少部分列です。

試す：点をドラッグして二つの分解の変化を見てから、再生を押して鎖がつなぎ合わされる様子を見てください。

有限の半順序集合は 2 つの数で測られます。最長の鎖の大きさである高さ \(h\) と、最大の反鎖の大きさである幅 \(w\) です。ミルスキーの定理：半順序集合は \(h\) 個の反鎖に分けられ、それより少なくはできません。証明は構成的です。各元 \(p\) に、\(p\) で終わる最長の鎖の大きさであるレベル \(\ell(p)\) を与えます。同じレベルの 2 元は比較できないのでレベルは反鎖であり、最長の鎖は \(h\) 個のレベルとそれぞれ 1 回ずつ出会います。

双対のディルワースの定理はより深く、半順序集合は \(w\) 本の鎖に分けられ、それより少なくはできません。反鎖の 2 点を同じ鎖に入れることはできないので、少なくはできません。\(w\) 本の鎖を作るには、真の比較可能性 \(p<q\) からなる 2 部グラフでマッチングをとり、マッチした組ごとに \(p\) と \(q\) をつなぎます。マッチした組ごとに 2 本の鎖が 1 本になるので、大きさ \(m\) の最大マッチングからは \(n-m\) 本の鎖が残り、2 部グラフについてのケーニッヒの定理がちょうどその大きさの反鎖を与えます。

実験では、点をドラッグするたびに両方の分解をその場で計算し、再生するとつなぎ合わせる過程を見られます。2 つの定理を合わせると \(n\le w\,h\) となり、エルデシュ・セケレシュの定理が得られます。相異なる \((r-1)(s-1)+1\) 個の数は、長さ \(r\) の増加列か長さ \(s\) の減少列を含みます。

ツォルンの補題は図の上端についての話です。有限の半順序集合ではどの鎖にも最大の元があり、登っていくと極大元（青緑の輪、パレート前線）に着きます。どの鎖も上界をもつ無限の半順序集合では、登る過程が無限に多くの段階を経る必要があるかもしれませんが、選択公理と同値なツォルンの補題が、それでも極大元が存在することを保証します。""",
 [("Mirsky's theorem",'ミルスキーの定理',r"h=\min\#\{\text{antichains covering }P\}"),
  ("Dilworth's theorem",'ディルワースの定理',r"w=\min\#\{\text{chains covering }P\}"),
  ('Bound on the size','大きさの評価',r"|P|\le w\,h"),
  ("Zorn's lemma",'ツォルンの補題',r"\begin{aligned}&\big(\forall C\ \text{chain}\ \exists\,u\ge C\big)\\&\quad\Rightarrow\exists\ \text{maximal } m\end{aligned}")],
 r"The permutation \(3\,1\,4\,2\,6\,5\) has longest increasing subsequence \(1\,2\,5\) (also \(3\,4\,6\)), so \(h=3\), and longest decreasing subsequence \(3\,2\) or \(4\,2\) or \(6\,5\), so \(w=2\). Indeed it splits into the two chains \(3\,4\,6\) and \(1\,2\,5\), and into the three antichains \(\{3,1\}\), \(\{4,2\}\), \(\{6,5\}\); and \(6\le2\cdot3\).",
 r"置換 \(3\,1\,4\,2\,6\,5\) の最長増加部分列は \(1\,2\,5\)（または \(3\,4\,6\)）なので \(h=3\)、最長減少部分列は \(3\,2\)、\(4\,2\)、\(6\,5\) などなので \(w=2\) です。実際、2 本の鎖 \(3\,4\,6\) と \(1\,2\,5\) に分けられ、3 つの反鎖 \(\{3,1\}\)、\(\{4,2\}\)、\(\{6,5\}\) にも分けられます。そして \(6\le2\cdot3\) です。",
 r"A maximal element is one with nothing above it, which is not the same as a greatest element above everything; the plane here usually has several maximal points and no greatest one. Dilworth's theorem still holds for infinite posets of finite width, but the proof needs a compactness argument, and for infinite width the analogous statement can fail (Perles). Points with equal coordinates are ordered by their index so that the relation stays antisymmetric.",
 r"極大元とは上に何もない元のことで、すべての元より上にある最大元とは違います。ここでの平面には、ふつう極大な点がいくつもあり、最大の点はありません。ディルワースの定理は幅が有限の無限半順序集合でも成り立ちますが、証明にはコンパクト性の議論が必要で、幅が無限の場合には同様の主張が成り立たないことがあります（ペルレス）。座標が等しい点どうしは、関係が反対称であるように番号で順序づけています。",
 'Why can no partition into chains use fewer chains than the size of an antichain?','鎖への分割が、反鎖の大きさより少ない本数ですまないのはなぜですか？',
 r"Two elements of an antichain are incomparable, so no chain contains both of them. Each element of the antichain therefore sits in a different chain, and any partition into chains has at least \(|A|\) chains. Dilworth's theorem says that a largest antichain makes this bound exact.",
 r"反鎖の 2 元は比較できないので、両方を含む鎖はありません。したがって反鎖の各元は別々の鎖に入り、鎖への分割には少なくとも \(|A|\) 本の鎖が必要です。ディルワースの定理は、最大の反鎖についてこの下界がちょうど達成されることを述べています。",
 [p('n','Points','点の数',4,24,1,14),c('shape','Arrangement','配置',0,3,1,0,[['Random','ランダム'],['Nearly a chain','ほぼ鎖'],['Nearly an antichain','ほぼ反鎖'],['A permutation','置換']]),p('seed','Sample','標本',1,40,1,3)])])
