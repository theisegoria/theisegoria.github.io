# Addition by hand: ordinals and cardinals (exec'd by build.py). Three 2D labs: ordinal arithmetic on matchsticks, Goodstein sequences, Schroeder-Bernstein chains.
add_expansion('ordinals-cardinals','Ordinals and cardinals: counting past infinity','順序数と基数：無限の先を数える',r"""Counting a finite set answers two questions at once: how many elements there are, and in which order they were counted. For infinite sets the two questions come apart, and set theory answers them with two kinds of number. An ordinal measures the length of a well-order, a linear order in which every non-empty subset has a least element.

The ordinals begin \(0,1,2,\dots\), continue with \(\omega\), the order type of \(\mathbb N\), then \(\omega+1,\omega+2,\dots,\omega\cdot2,\dots,\omega^2,\dots,\omega^\omega,\dots\), and the limit of \(\omega,\omega^\omega,\omega^{\omega^\omega},\dots\) is \(\varepsilon_0\). Every well-order is isomorphic to exactly one ordinal, and in von Neumann's construction every ordinal is the set of the ordinals below it. Ordinal addition places one well-order after another and multiplication repeats one well-order along another; both are associative and neither is commutative: \(1+\omega=\omega\) but \(\omega+1>\omega\), and \(2\cdot\omega=\omega\) but \(\omega\cdot2=\omega+\omega\). Every ordinal below \(\varepsilon_0\) has a Cantor normal form \(\omega^{\beta_1}c_1+\dots+\omega^{\beta_k}c_k\) with \(\beta_1>\dots>\beta_k\), which makes the arithmetic mechanical.

Since a well-order has no infinite descending sequence, ordinals prove that processes stop. The most striking case is Goodstein's theorem: its sequences grow for longer than anything physical could follow and still reach 0, and Kirby and Paris showed that the theorem cannot be proved in Peano arithmetic.

A cardinal measures size alone. \(|A|=|B|\) means that there is a bijection, \(|A|\le|B|\) that there is an injection, and the Cantor–Schröder–Bernstein theorem says that injections in both directions give a bijection. The infinite ordinals above are all countable: they are different orders on a set of size \(\aleph_0\). Cantor's pairing lists \(\mathbb N\times\mathbb N\), interleaving digits gives \(|\mathbb R^2|=|\mathbb R|\), and the diagonal argument on the set theory page gives \(|\mathbb R|>\aleph_0\). The least uncountable ordinal \(\omega_1\) is the cardinal \(\aleph_1\), and whether \(2^{\aleph_0}=\aleph_1\), the continuum hypothesis, cannot be decided from the usual axioms ZFC.

The experiments add and multiply ordinals as rows of matchsticks, watch the ordinal of a Goodstein sequence fall while its value climbs, and follow the chains of the Schröder–Bernstein proof.""",r"""有限集合を数えると、二つの問いに同時に答えることになります。要素がいくつあるかと、どの順に数えたかです。無限集合ではこの二つの問いが分かれ、集合論は二種類の数でそれに答えます。順序数は整列順序、つまり空でないどの部分集合にも最小元がある線形順序の長さを測ります。

順序数は \(0,1,2,\dots\) から始まり、\(\mathbb N\) の順序型である \(\omega\)、続いて \(\omega+1,\omega+2,\dots,\omega\cdot2,\dots,\omega^2,\dots,\omega^\omega,\dots\) と続き、\(\omega,\omega^\omega,\omega^{\omega^\omega},\dots\) の極限が \(\varepsilon_0\) です。どの整列集合もちょうど一つの順序数と同型で、フォン・ノイマンの構成では各順序数はそれより小さい順序数全体の集合です。順序数の加法は整列集合を一つのあとにもう一つ並べることで、乗法は一つの整列集合をもう一つに沿って繰り返すことです。どちらも結合的ですが、どちらも可換ではありません。\(1+\omega=\omega\) ですが \(\omega+1>\omega\) で、\(2\cdot\omega=\omega\) ですが \(\omega\cdot2=\omega+\omega\) です。\(\varepsilon_0\) より小さいどの順序数も、\(\beta_1>\dots>\beta_k\) としてカントールの標準形 \(\omega^{\beta_1}c_1+\dots+\omega^{\beta_k}c_k\) をもち、これで計算が機械的になります。

整列集合には無限に下がり続ける列がないので、順序数は手続きが止まることの証明に使えます。最も印象的なのはグッドスタインの定理です。その数列は物理的には追いきれないほど長く増え続けますが、それでも 0 に達します。カービーとパリスは、この定理がペアノ算術では証明できないことを示しました。

基数は大きさだけを測ります。\(|A|=|B|\) は全単射があること、\(|A|\le|B|\) は単射があることを意味し、カントール・シュレーダー・ベルンシュタインの定理は、両方向の単射があれば全単射があると述べます。上の無限順序数はどれも可算で、大きさ \(\aleph_0\) の集合の上の異なる順序にすぎません。カントールの対関数は \(\mathbb N\times\mathbb N\) を一列に並べ、数字を交互に並べると \(|\mathbb R^2|=|\mathbb R|\) が得られ、集合論のページの対角線論法から \(|\mathbb R|>\aleph_0\) が得られます。最小の非可算順序数 \(\omega_1\) が基数 \(\aleph_1\) で、\(2^{\aleph_0}=\aleph_1\) かどうか、つまり連続体仮説は、通常の公理系 ZFC からは決まりません。

ここでの実験では、順序数をマッチ棒の列として足したり掛けたりし、グッドスタイン数列の値が増えるあいだに順序数が下がるのを見て、シュレーダー・ベルンシュタインの証明の鎖をたどります。""",'foundations','Sets, functions, injections and bijections; equivalence relations and orders; proof by induction','集合、関数、単射と全単射、同値関係と順序、帰納法による証明','J. Bagaria · Set Theory, Stanford Encyclopedia of Philosophy','https://plato.stanford.edu/entries/set-theory/',[
L('oc-ordinal-arith','1. Ordinal arithmetic: one after another','1. 順序数の算術：ひとつずつ後ろに並べる',
 r"""An ordinal is a well-order up to isomorphism, so it can be drawn as a row of points read from left to right. In the figure each element is a matchstick, and a copy of \(\omega^d\) is cut into \(\omega\) copies of \(\omega^{d-1}\), each 0.6 times as wide as the one before, so that infinitely many fit in a finite width.

Try: Choose two ordinals \(\alpha\) and \(\beta\), read their sum in the bottom row, and compare it with the sum in the other order.

Tall sticks are limits: the height shows the largest power of \(\omega\) that divides the element. The sum \(\alpha+\beta\) is the order type of \(\alpha\) followed by \(\beta\), and the product \(\alpha\cdot\beta\) is \(\beta\) copies of \(\alpha\) placed one after another. The top row shows the pieces, the bottom row the same well-order counted afresh as one ordinal, and gray lines carry each element to its place: \(\delta\in\alpha\) stays where it is and \(\delta\in\beta\) goes to \(\alpha+\delta\).

Put \(\alpha=1\) and \(\beta=\omega\): the one extra point in front is absorbed, every line shifts by one, and \(1+\omega=\omega\). Swap the order and the extra point lands after all of \(\omega\), as a last element that \(\omega\) does not have, so \(\omega+1\neq\omega\). Multiplication behaves the same way: \(2\cdot\omega\) is \(\omega\) pairs, which is \(\omega\), while \(\omega\cdot2\) is two copies of \(\omega\).

In Cantor normal form a finite or smaller term is swallowed by a later larger one, \(\omega^i+\omega^j=\omega^j\) for \(i<j\), and that rule is the whole difference between the two orders. The laws that survive are associativity, left distributivity \(\alpha(\beta+\gamma)=\alpha\beta+\alpha\gamma\) and left cancellation. As sets all these ordinals are countable. The readout shows Cantor's pairing \(\pi(a,b)=\tfrac12(a+b)(a+b+1)+b\), which sends the element \(\omega\cdot a+b\) of \(\omega^2\) to a natural number: a very different order on a set of the same size \(\aleph_0\).""",
 r"""順序数は同型を除いた整列集合なので、左から右へ読む点の列として描けます。図では各要素が 1 本のマッチ棒で、\(\omega^d\) の写しは \(\omega\) 個の \(\omega^{d-1}\) の写しに分けられ、それぞれが一つ前の 0.6 倍の幅をもつので、無限個が有限の幅に収まります。

試す：二つの順序数 \(\alpha\) と \(\beta\) を選び、下段で和を読み取って、順序を入れ替えた和と比べてください。

背の高い棒は極限で、その高さは要素を割り切る \(\omega\) の最大のべきを表します。和 \(\alpha+\beta\) は \(\alpha\) のあとに \(\beta\) を続けた順序型で、積 \(\alpha\cdot\beta\) は \(\alpha\) の写しを \(\beta\) 個つぎつぎに並べたものです。上段は部品を、下段は同じ整列集合を一つの順序数として数え直したものを示し、灰色の線が各要素を行き先へ運びます。\(\delta\in\alpha\) はそのまま、\(\delta\in\beta\) は \(\alpha+\delta\) へ行きます。

\(\alpha=1\)、\(\beta=\omega\) としてください。前にある 1 個の点は吸収され、どの線も一つずつずれて、\(1+\omega=\omega\) になります。順序を入れ替えると、余分な点は \(\omega\) 全体のあと、つまり \(\omega\) にはない最後の要素の位置に来るので、\(\omega+1\neq\omega\) です。乗法も同じで、\(2\cdot\omega\) は \(\omega\) 個の組なので \(\omega\) ですが、\(\omega\cdot2\) は \(\omega\) の写し二つです。

カントールの標準形では、有限の項や小さい項は、あとに来るより大きい項に飲み込まれます。\(i<j\) なら \(\omega^i+\omega^j=\omega^j\) で、二つの順序の違いはこの規則がすべてです。成り立つ法則は、結合法則、左分配法則 \(\alpha(\beta+\gamma)=\alpha\beta+\alpha\gamma\)、左からの簡約です。集合としては、これらの順序数はどれも可算です。読み取り欄には、\(\omega^2\) の要素 \(\omega\cdot a+b\) を自然数へ送るカントールの対関数 \(\pi(a,b)=\tfrac12(a+b)(a+b+1)+b\) を示しています。同じ大きさ \(\aleph_0\) の集合の上の、まったく違う順序です。""",
 [('Sum and product','和と積',r"\begin{aligned}\alpha+\beta&=\operatorname{type}(\alpha\ \text{then}\ \beta)\\\alpha\cdot\beta&=\operatorname{type}(\beta\ \text{copies of}\ \alpha)\end{aligned}"),
  ('Order matters','順序による違い',r"\begin{aligned}&1+\omega=\omega<\omega+1\\&2\cdot\omega=\omega<\omega\cdot2\end{aligned}"),
  ('Absorption','吸収',r"\omega^i+\omega^j=\omega^j\ (i<j)")],
 r"\((\omega+1)\cdot2=(\omega+1)+(\omega+1)=\omega+(1+\omega)+1=\omega+\omega+1=\omega\cdot2+1\), not \(\omega\cdot2+2\): distributing from the right fails. And \((\omega+1)\cdot\omega=\omega^2\), because \(\omega\) copies of \(\omega+1\) are \(\omega+(1+\omega)+(1+\omega)+\cdots\), in which every extra point is absorbed by the copy of \(\omega\) after it.",
 r"\((\omega+1)\cdot2=(\omega+1)+(\omega+1)=\omega+(1+\omega)+1=\omega+\omega+1=\omega\cdot2+1\) で、\(\omega\cdot2+2\) ではありません。右からの分配は成り立ちません。また \((\omega+1)\cdot\omega=\omega^2\) です。\(\omega+1\) の写し \(\omega\) 個は \(\omega+(1+\omega)+(1+\omega)+\cdots\) で、余分な点はどれも直後の \(\omega\) の写しに吸収されるからです。",
 r"The picture is an order embedding, not a drawing to scale: the widths shrink by the factor 0.6 only so that infinitely many copies fit, and once a block is narrower than about a third of a percent of the row only its first element is drawn. Subtraction works on the left only: when \(\alpha\le\beta\) there is exactly one \(\xi\) with \(\alpha+\xi=\beta\), but \(\xi+1=\omega\) has no solution, since \(\omega\) has no last element.",
 r"この図は順序を保つ埋め込みで、縮尺どおりの図ではありません。幅を 0.6 倍ずつ縮めるのは無限個の写しを収めるためだけで、ブロックの幅が列の約 0.3 パーセントより狭くなると、最初の要素だけを描いています。引き算は左側からしかできません。\(\alpha\le\beta\) なら \(\alpha+\xi=\beta\) となる \(\xi\) はちょうど一つありますが、\(\omega\) には最後の要素がないので、\(\xi+1=\omega\) には解がありません。",
 r'Why is \(1+\omega=\omega\) but \(\omega+1\neq\omega\)?',r'なぜ \(1+\omega=\omega\) なのに \(\omega+1\neq\omega\) なのですか？',
 r"In \(1+\omega\) the extra point comes first, and \(n\mapsto n\) on it, \(1+k\mapsto k+1\) on the rest, is an isomorphism with \(\omega\). In \(\omega+1\) the extra point comes after every natural number and is a last element; \(\omega\) has no last element, so no isomorphism exists.",
 r"\(1+\omega\) では余分な点が先頭に来るので、その点を 0 に、残りの \(1+k\) を \(k+1\) に送ると \(\omega\) との同型になります。\(\omega+1\) では余分な点がすべての自然数のあとに来て最後の要素になりますが、\(\omega\) には最後の要素がないので、同型は存在しません。",
 [c('al',r'Ordinal \(\alpha\)',r'順序数 \(\alpha\)',0,7,1,0,[[r'\(1\)',r'\(1\)'],[r'\(2\)',r'\(2\)'],[r'\(\omega\)',r'\(\omega\)'],[r'\(\omega+1\)',r'\(\omega+1\)'],[r'\(\omega+2\)',r'\(\omega+2\)'],[r'\(\omega\cdot2\)',r'\(\omega\cdot2\)'],[r'\(\omega^2\)',r'\(\omega^2\)'],[r'\(\omega^2+1\)',r'\(\omega^2+1\)']]),
  c('be',r'Ordinal \(\beta\)',r'順序数 \(\beta\)',0,7,1,2,[[r'\(1\)',r'\(1\)'],[r'\(2\)',r'\(2\)'],[r'\(\omega\)',r'\(\omega\)'],[r'\(\omega+1\)',r'\(\omega+1\)'],[r'\(\omega+2\)',r'\(\omega+2\)'],[r'\(\omega\cdot2\)',r'\(\omega\cdot2\)'],[r'\(\omega^2\)',r'\(\omega^2\)'],[r'\(\omega^2+1\)',r'\(\omega^2+1\)']]),
  c('op','Operation','演算',0,3,1,0,[[r'\(\alpha+\beta\)',r'\(\alpha+\beta\)'],[r'\(\beta+\alpha\)',r'\(\beta+\alpha\)'],[r'\(\alpha\cdot\beta\)',r'\(\alpha\cdot\beta\)'],[r'\(\beta\cdot\alpha\)',r'\(\beta\cdot\alpha\)']])]),
L('oc-goodstein','2. Goodstein sequences: a descent hidden inside growth','2. グッドスタイン数列：増加の中に隠れた下降',
 r"""Write a number in hereditary base 2: as a sum of powers of 2, with every exponent written the same way, and its exponents too. For example \(4=2^2\) and \(7=2^2+2+1\). The Goodstein sequence of \(m\) starts with \(G_0=m\). At step \(k\) the term \(G_k\) is written in hereditary base \(k+2\), every \(k+2\) is replaced by \(k+3\), and 1 is subtracted.

Try: Start from 3, then from 4, and compare the value on the left with the ordinal on the right.

From 3 the sequence runs \(3,3,3,2,1,0\). From 4 it runs \(4,26,41,60,83,109,\dots\): the base grows by one at every step and the number keeps growing with it, and the terms reach 0 only at step \(3\cdot2^{402653211}-3\). Larger starting values grow far faster.

Goodstein's theorem says that every such sequence reaches 0. The proof replaces the base by \(\omega\) instead. The term \(G_k\) then becomes an ordinal \(o_k\) below \(\varepsilon_0\): \(4=2^2\) becomes \(\omega^\omega\), and \(26=2\cdot3^2+2\cdot3+2\) becomes \(\omega^2\cdot2+\omega\cdot2+2\). Bumping the base does not change this ordinal at all, since the base is \(\omega\) either way, and subtracting 1 lowers it: either the last coefficient drops by one, or a term \(\omega^e\) is broken into a sum of smaller powers with finite coefficients. So \(o_0>o_1>o_2>\cdots\), and a strictly decreasing sequence of ordinals is finite because ordinals are well-ordered.

The left panel shows the value climbing on a logarithmic scale; the right panel places each \(o_k\) by an order embedding, and it falls at every step. Kirby and Paris proved in 1982 that Peano arithmetic cannot prove Goodstein's theorem: the descent through all ordinals below \(\varepsilon_0\) is beyond its reach, although every single sequence is an ordinary computation with integers.""",
 r"""数を遺伝的な 2 進法で書きます。2 のべきの和として書き、指数も同じように書き、その指数もまた同じように書くのです。たとえば \(4=2^2\)、\(7=2^2+2+1\) です。\(m\) のグッドスタイン数列は \(G_0=m\) から始まります。ステップ \(k\) では、項 \(G_k\) を遺伝的な \(k+2\) 進法で書き、\(k+2\) をすべて \(k+3\) に置き換えてから 1 を引きます。

試す：まず 3 から、次に 4 から始めて、左の値と右の順序数を見比べてください。

3 から始めると数列は \(3,3,3,2,1,0\) です。4 から始めると \(4,26,41,60,83,109,\dots\) となり、底がステップごとに 1 ずつ増えるのにつれて数も増え続け、項が 0 に達するのはステップ \(3\cdot2^{402653211}-3\) になってからです。もっと大きな値から始めると、はるかに速く増えます。

グッドスタインの定理は、こうした数列がどれも 0 に達すると述べます。証明では、底を代わりに \(\omega\) に置き換えます。すると項 \(G_k\) は \(\varepsilon_0\) より小さい順序数 \(o_k\) になります。\(4=2^2\) は \(\omega^\omega\) に、\(26=2\cdot3^2+2\cdot3+2\) は \(\omega^2\cdot2+\omega\cdot2+2\) になります。底を上げても、どちらにせよ底は \(\omega\) なので、この順序数はまったく変わりません。そして 1 を引くと順序数は下がります。最後の係数が一つ減るか、項 \(\omega^e\) が有限の係数をもつより小さなべきの和に崩れるかのどちらかです。したがって \(o_0>o_1>o_2>\cdots\) で、順序数は整列しているので、狭義減少する順序数の列は有限です。

左の図は値が対数目盛で増えていく様子を、右の図は順序を保つ埋め込みで各 \(o_k\) を置いたもので、ステップごとに下がります。カービーとパリスは 1982 年に、ペアノ算術ではグッドスタインの定理を証明できないことを示しました。一つひとつの数列は整数のふつうの計算にすぎないのに、\(\varepsilon_0\) より小さいすべての順序数を通る下降はペアノ算術の手に負えないのです。""",
 [('One step','1 ステップ',r"G_{k+1}=G_k\big[\,k+2\mapsto k+3\,\big]-1"),
  ('Ordinal of a term','項の順序数',r"o_k=G_k\big[\,k+2\mapsto\omega\,\big]<\varepsilon_0"),
  ('Descent','下降',r"o_{k+1}<o_k"),
  ('Sequence of 4','4 の数列',r"G(4)=4,26,41,60,83,\dots")],
 r"\(G_0=4=2^2\) has ordinal \(\omega^\omega\). Then \(G_1=3^3-1=26=2\cdot3^2+2\cdot3+2\), ordinal \(\omega^2\cdot2+\omega\cdot2+2\); the value grew from 4 to 26 while the ordinal fell from \(\omega^\omega\) far down to below \(\omega^3\). Next \(G_2=2\cdot4^2+2\cdot4+2-1=41\), ordinal \(\omega^2\cdot2+\omega\cdot2+1\), and \(G_3=2\cdot5^2+2\cdot5+1-1=60\), ordinal \(\omega^2\cdot2+\omega\cdot2\).",
 r"\(G_0=4=2^2\) の順序数は \(\omega^\omega\) です。次に \(G_1=3^3-1=26=2\cdot3^2+2\cdot3+2\) で、順序数は \(\omega^2\cdot2+\omega\cdot2+2\) です。値は 4 から 26 に増えましたが、順序数は \(\omega^\omega\) から \(\omega^3\) より下まで大きく下がりました。続いて \(G_2=2\cdot4^2+2\cdot4+2-1=41\) で順序数は \(\omega^2\cdot2+\omega\cdot2+1\)、\(G_3=2\cdot5^2+2\cdot5+1-1=60\) で順序数は \(\omega^2\cdot2+\omega\cdot2\) です。",
 r"The values are computed exactly with big integers; only the plot uses \(\log_{10}(1+G_k)\). The vertical positions in the right panel show order only, not size: each degree of \(\omega\) and each coefficient takes a geometric share of a band, so differences deep inside a band are too small to see, although every step does go down. The starting values stop at 7 because 8 is \(2^{2+1}\), whose ordinal \(\omega^{\omega+1}\) lies beyond the ordinals this picture places. The notation must be hereditary: if only the outer base were changed, the sequence would be the much tamer weak Goodstein sequence.",
 r"値は大きな整数で厳密に計算しており、図だけが \(\log_{10}(1+G_k)\) を使っています。右の図の縦の位置は順序だけを表し、大きさは表しません。\(\omega\) の各次数と各係数が帯の幾何的な割合を占めるので、帯の奥深くでの差は小さすぎて見えませんが、どのステップでも必ず下がっています。出発値を 7 までにしているのは、8 が \(2^{2+1}\) で、その順序数 \(\omega^{\omega+1}\) がこの図で置ける範囲を超えるからです。表記は遺伝的でなければなりません。いちばん外の底だけを変えると、はるかにおとなしい弱いグッドスタイン数列になります。",
 'Why must every Goodstein sequence reach 0, although its terms grow?','項が増えていくのに、どのグッドスタイン数列も 0 に達しなければならないのはなぜですか？',
 r"Replace the base by \(\omega\): each term becomes an ordinal below \(\varepsilon_0\). Changing the base leaves that ordinal unchanged and subtracting 1 makes it strictly smaller, so the ordinals form a strictly decreasing sequence. In a well-order such a sequence is finite, so after finitely many steps the term is 0.",
 r"底を \(\omega\) に置き換えると、各項は \(\varepsilon_0\) より小さい順序数になります。底を変えてもその順序数は変わらず、1 を引くと狭義に小さくなるので、順序数は狭義減少列をなします。整列集合ではそのような列は有限なので、有限回のステップで項は 0 になります。",
 [p('m',r'Starting value \(m=G_0\)',r'出発値 \(m=G_0\)',1,7,1,4),p('N',r'Steps shown \(N\)',r'表示するステップ数 \(N\)',4,240,1,60)]),
L('oc-csb','3. Cantor–Schröder–Bernstein: two injections make a bijection','3. カントール・シュレーダー・ベルンシュタイン：二つの単射から全単射を作る',
 r"""For cardinals, \(|A|\le|B|\) means that there is an injection \(A\to B\). The Cantor–Schröder–Bernstein theorem says that injections \(f:A\to B\) and \(g:B\to A\) together give a bijection, so \(|A|\le|B|\) and \(|B|\le|A|\) imply \(|A|=|B|\).

Try: Drag the handle along \(A\) to trace a chain back to its start.

The proof is a picture. Draw \(A\) and \(B\) as two rows and every arrow of \(f\) and \(g\). Starting from any element and applying \(f\) and \(g\) forwards, and their inverses backwards wherever they exist, traces out a chain, and every element lies on exactly one chain.

Going backwards, a chain does one of four things. It stops at an element of \(A\) outside the image of \(g\): it starts in \(A\). It stops at an element of \(B\) outside the image of \(f\): it starts in \(B\). It returns to where it began: a cycle. Or it goes on forever without repeating: a chain infinite in both directions.

On a chain that starts in \(A\), \(f\) pairs each element of \(A\) with the next element, which lies in \(B\), and misses nothing. On a chain that starts in \(B\) that would miss the first element, so there \(g^{-1}\) pairs each element of \(A\) with the element before it. On cycles and two-way chains either choice works; take \(f\). The result \(h\) is a bijection, built without any choice.

The lab uses \(A=B=\mathbb N\) and four injections each way, among them a shift \(\sigma\) of \(\mathbb N\) along one two-way orbit \(\cdots\to5\to3\to1\to0\to2\to4\to\cdots\). Hollow dots have no arrow coming in and start chains; the wide bands show \(h\).""",
 r"""基数については、\(|A|\le|B|\) は単射 \(A\to B\) があることを意味します。カントール・シュレーダー・ベルンシュタインの定理は、単射 \(f:A\to B\) と \(g:B\to A\) があれば合わせて全単射が得られる、つまり \(|A|\le|B|\) と \(|B|\le|A|\) から \(|A|=|B|\) が従うと述べます。

試す：ハンドルを \(A\) に沿ってドラッグし、鎖を始点までたどってください。

証明は一枚の図です。\(A\) と \(B\) を二つの列として描き、\(f\) と \(g\) の矢印をすべて描きます。どの要素から出発しても、\(f\) と \(g\) を前向きに、その逆写像を存在するかぎり後ろ向きに適用すると鎖が描かれ、どの要素もちょうど一つの鎖に乗っています。

後ろ向きにたどると、鎖は四つのうちどれかになります。\(g\) の像に入らない \(A\) の要素で止まるなら、鎖は \(A\) から始まります。\(f\) の像に入らない \(B\) の要素で止まるなら、\(B\) から始まります。出発点に戻るなら巡回です。繰り返さずに永遠に続くなら、両方向に無限の鎖です。

\(A\) から始まる鎖では、\(f\) が \(A\) の各要素を次の要素、つまり \(B\) の要素と組にし、取りこぼしがありません。\(B\) から始まる鎖でそうすると最初の要素を取りこぼすので、そこでは \(g^{-1}\) が \(A\) の各要素を一つ前の要素と組にします。巡回と両方向に無限の鎖ではどちらでもよいので \(f\) を使います。こうしてできる \(h\) は全単射で、選択公理はまったく使っていません。

この実験では \(A=B=\mathbb N\) とし、それぞれの向きに 4 種類の単射を用意しています。その中には、一本の両方向の軌道 \(\cdots\to5\to3\to1\to0\to2\to4\to\cdots\) に沿って \(\mathbb N\) をずらす \(\sigma\) もあります。中抜きの点には矢印が入ってこないので鎖の始点になり、幅の広い帯が \(h\) を表します。""",
 [('Theorem','定理',r"\begin{aligned}&|A|\le|B|\ \wedge\ |B|\le|A|\\&\quad\Longrightarrow\ |A|=|B|\end{aligned}"),
  ('The bijection','全単射',r"\begin{aligned}&h(a)=\\&\begin{cases}g^{-1}(a)&\text{if the chain of }a\text{ starts in }B,\\ f(a)&\text{otherwise}\end{cases}\end{aligned}")],
 r"With \(A=[0,1]\), \(B=[0,1)\), \(f(x)=x/2\) and \(g(y)=y\), the only point of \(A\) outside \(g(B)\) is 1, and its chain is \(1\to\tfrac12\to\tfrac12\to\tfrac14\to\cdots\). Every other point except 0 walks back to a point of \(B\) above \(\tfrac12\), outside the image of \(f\). So \(h(2^{-k})=2^{-k-1}\) and \(h(x)=x\) for every other \(x\): a bijection \([0,1]\to[0,1)\). In the same way, interleaving decimal digits is an injection \([0,1)^2\to[0,1)\), \(x\mapsto(x,0)\) is one back, and so \(|\mathbb R^2|=|\mathbb R|\).",
 r"\(A=[0,1]\)、\(B=[0,1)\)、\(f(x)=x/2\)、\(g(y)=y\) とすると、\(g(B)\) に入らない \(A\) の点は 1 だけで、その鎖は \(1\to\tfrac12\to\tfrac12\to\tfrac14\to\cdots\) です。0 以外のほかの点は、逆にたどると \(\tfrac12\) より上の \(B\) の点、つまり \(f\) の像の外に行き着きます。したがって \(h(2^{-k})=2^{-k-1}\)、ほかのすべての \(x\) で \(h(x)=x\) で、全単射 \([0,1]\to[0,1)\) が得られます。同じように、小数の数字を交互に並べる写像は単射 \([0,1)^2\to[0,1)\) で、逆向きには \(x\mapsto(x,0)\) があるので、\(|\mathbb R^2|=|\mathbb R|\) です。",
 r"Only the first sixteen elements of each row are drawn; arrows that leave the window are dashed, and chains are traced exactly, however far they go. The shift is \(\sigma(n)=n+2\) for even \(n\), \(\sigma(1)=0\) and \(\sigma(n)=n-2\) for odd \(n\ge3\). The theorem needs no axiom of choice, but the statement that any two sets are comparable, \(|A|\le|B|\) or \(|B|\le|A|\), is equivalent to it.",
 r"各列の最初の 16 個の要素だけを描いています。枠の外へ出る矢印は破線で示し、鎖はどこまで遠くへ行っても正確にたどっています。ずらし \(\sigma\) は、偶数 \(n\) で \(\sigma(n)=n+2\)、\(\sigma(1)=0\)、奇数 \(n\ge3\) で \(\sigma(n)=n-2\) です。この定理に選択公理は要りませんが、任意の二つの集合が比較可能である、つまり \(|A|\le|B|\) または \(|B|\le|A|\) であるという主張は選択公理と同値です。",
 r'With \(f(n)=2n\) and \(g(m)=2m\) on \(\mathbb N\), what is \(h(2)\)?',r'\(\mathbb N\) 上で \(f(n)=2n\)、\(g(m)=2m\) のとき、\(h(2)\) はいくつですか？',
 r"Walking back, \(2_A\) comes from \(1_B\), since \(g(1)=2\), and 1 is odd, so it is not in the image of \(f\). The chain starts in \(B\), and \(h(2)=g^{-1}(2)=1\).",
 r"逆にたどると、\(g(1)=2\) なので \(2_A\) は \(1_B\) から来ています。1 は奇数なので \(f\) の像に入りません。鎖は \(B\) から始まるので、\(h(2)=g^{-1}(2)=1\) です。",
 [c('f',r'Injection \(f:A\to B\)',r'単射 \(f:A\to B\)',0,3,1,1,[[r'\(n+1\)',r'\(n+1\)'],[r'\(2n\)',r'\(2n\)'],[r'\(n\)',r'\(n\)'],[r'\(\sigma(n)\)',r'\(\sigma(n)\)']]),
  c('g',r'Injection \(g:B\to A\)',r'単射 \(g:B\to A\)',0,3,1,3,[[r'\(m+1\)',r'\(m+1\)'],[r'\(2m+1\)',r'\(2m+1\)'],[r'\(m\)',r'\(m\)'],[r'\(2m\)',r'\(2m\)']]),
  p('a',r'Element \(a\in A\)',r'要素 \(a\in A\)',0,15,1,2)])])
