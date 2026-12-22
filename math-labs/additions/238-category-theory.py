# Category theory (exec'd by build.py). Replaces the earlier standalone page at the same route. All labs are 2D: the subject is diagrams.
add_expansion('category-theory','Category theory: arrows, functors and universal properties','圏論：射・関手・普遍性',r"""Category theory studies mathematical objects through the maps between them. A category has objects, arrows from one object to another, an identity arrow on each object and a rule for composing arrows end to end, subject to two laws: composition is associative, and identities change nothing. Sets with functions, vector spaces with linear maps, topological spaces with continuous maps, a group seen as arrows on one object, and a partially ordered set with one arrow for each relation \(a\le b\) are all categories.

The language was introduced by Samuel Eilenberg and Saunders Mac Lane in 1945 to say precisely what it means for a construction to be natural. A functor \(F\) carries objects to objects and arrows to arrows and preserves identities and composites. A natural transformation \(\eta:F\Rightarrow G\) is a family of arrows \(\eta_X:FX\to GX\), one for each object, that agrees with every arrow \(f:X\to Y\) in the sense that \(Gf\circ\eta_X=\eta_Y\circ Ff\).

Many constructions are described by a universal property: a product, a pullback or a quotient is the object through which every competitor factors in exactly one way, and it is therefore unique up to a unique isomorphism. Limits collect the constructions with maps going in, and colimits, their duals, those with maps coming out.

An adjunction \(F\dashv G\) is a natural bijection between arrows \(FA\to B\) and arrows \(A\to GB\); free constructions, currying and rounding down are examples. The Yoneda lemma says that natural transformations from \(\mathrm{Hom}(A,-)\) to \(F\) are the elements of \(FA\), so an object is determined by the arrows out of it, and dually by the arrows into it.

The experiments regroup a chain of functions, build functors between small posets, test naturality squares element by element, compute limits and colimits of finite sets and break them, read an adjunction in two directions, and check the Yoneda lemma on graphs.""",r"""圏論は、数学の対象をその間の写像を通して調べます。圏には対象、ある対象から別の対象への射、各対象の恒等射、そして射をつなげて合成する規則があり、2 つの法則を満たします。合成は結合的で、恒等射は何も変えません。集合と関数、ベクトル空間と線形写像、位相空間と連続写像、1 つの対象の上の射とみなした群、関係 \(a\le b\) ごとに射が 1 本ある半順序集合は、どれも圏です。

この言葉は 1945 年に、サミュエル・アイレンベルグとソーンダース・マックレーンが、構成が自然であるとはどういうことかを正確に述べるために導入しました。関手 \(F\) は対象を対象に、射を射に移し、恒等射と合成を保ちます。自然変換 \(\eta:F\Rightarrow G\) は、対象ごとに 1 本ずつ選んだ射 \(\eta_X:FX\to GX\) の族で、どの射 \(f:X\to Y\) についても \(Gf\circ\eta_X=\eta_Y\circ Ff\) を満たすものです。

多くの構成は普遍性によって記述されます。積、引き戻し、商は、どの競争相手もちょうど 1 通りにそこを経由する対象であり、そのため唯一の同型を除いて一意です。写像が入ってくる構成をまとめたものが極限で、その双対、写像が出ていく構成が余極限です。

随伴 \(F\dashv G\) は、射 \(FA\to B\) と射 \(A\to GB\) の間の自然な全単射で、自由な構成、カリー化、切り捨てがその例です。米田の補題は、\(\mathrm{Hom}(A,-)\) から \(F\) への自然変換が \(FA\) の要素にほかならないことを述べます。したがって対象は、そこから出る射によって、双対的にはそこへ入る射によって決まります。

ここでの実験では、関数の列のまとめ方を変え、小さな半順序集合の間の関手を作り、自然性の四角形を要素ごとに確かめ、有限集合の極限と余極限を計算して壊し、随伴を 2 つの方向から読み、グラフの上で米田の補題を確かめます。""",'foundations','Set theory: sets and functions; composition of functions; partial orders; basic algebra','集合論（集合と関数）、関数の合成、半順序、基本的な代数','Emily Riehl · Category Theory in Context (Dover, 2016)','https://emilyriehl.github.io/files/context.pdf',[
L('cat-composition','1. Composition: regrouping is not reordering','1. 合成：まとめ方を変えても順序は変わらない',
 r"""A category specifies objects, arrows with a source and a target, an identity arrow on each object, and a composite \(g\circ f:A\to C\) for every \(f:A\to B\) and \(g:B\to C\). Read \(g\circ f\) from right to left: first \(f\), then \(g\). In the category of sets the objects are sets and the arrows are functions. In topology the arrows are the continuous maps, and in linear algebra the linear ones: the word arrow means whatever kind of map the category allows.

Try: Switch the grouping: a column disappears, because its two arrows have been fused into one, but the last column stays as it was.

Here \(A\), \(B\), \(C\) and \(D\) are four labeled copies of the real numbers. The moving values are elements of these sets, not objects of the category. Two laws are required. Associativity says that a chain of three arrows has one composite, whichever neighboring pair is composed first. The unit law says that \(\mathrm{id}_B\circ f=f=f\circ\mathrm{id}_A\). Both are equations between arrows, so they must hold for every input, which is why the figure carries a whole interval along with the chosen point. Associativity never allows the order to change.

A directed graph alone is not yet a category, since identities and composites are missing, but it generates one whose arrows are the paths. The graph \(A\to B\to C\to D\) generates a category with \(4+3+2+1=10\) arrows, counting the four paths of length zero.""",
 r"""圏は、対象、始域と終域をもつ射、各対象の恒等射、そして \(f:A\to B\) と \(g:B\to C\) に対する合成 \(g\circ f:A\to C\) からなります。\(g\circ f\) は右から左へ読み、先に \(f\)、次に \(g\) を適用します。集合の圏では、対象は集合、射は関数です。位相空間の圏の射は連続写像、線形代数の圏の射は線形写像です。射とは、その圏が許す種類の写像のことです。

試す：まとめ方を切り替えてみましょう。2 本の射が 1 本に融合するので列が 1 つ消えますが、最後の列は変わりません。

ここでは \(A\)、\(B\)、\(C\)、\(D\) は、別々にラベルをつけた実数全体の 4 つの写しです。動く値はこれらの集合の要素であり、圏の対象ではありません。法則は 2 つ必要です。結合律は、3 本の射の列の合成が、隣り合うどちらの組を先に合成しても 1 つに決まることを述べます。単位律は \(\mathrm{id}_B\circ f=f=f\circ\mathrm{id}_A\) です。どちらも射の等式なので、すべての入力で成り立たなければなりません。そのため図では、選んだ点だけでなく区間全体を運んでいます。結合律は、順序の変更を決して許しません。

有向グラフだけでは恒等射と合成がないのでまだ圏ではありませんが、道を射とする圏を生成します。グラフ \(A\to B\to C\to D\) が生成する圏の射は、長さ 0 の道 4 本を含めて \(4+3+2+1=10\) 本です。""",
 [('Associativity','結合律',r"h\circ(g\circ f)=(h\circ g)\circ f"),
  ('Unit law','単位律',r"\mathrm{id}_B\circ f=f=f\circ\mathrm{id}_A")],
 r"Take \(f(x)=x+1\), \(g(x)=2x\), \(h(x)=x^2\) and \(x=1.5\). One step at a time: \(1.5\mapsto2.5\mapsto5\mapsto25\). With \(h\circ g\) formed first, \((h\circ g)(y)=4y^2\) and \(4\cdot2.5^2=25\) again. In the other order \(f(g(1.5))=4\), while \(g(f(1.5))=5\).",
 r"\(f(x)=x+1\)、\(g(x)=2x\)、\(h(x)=x^2\)、\(x=1.5\) とします。1 本ずつ進むと \(1.5\mapsto2.5\mapsto5\mapsto25\) です。先に \(h\circ g\) を作ると \((h\circ g)(y)=4y^2\) で、やはり \(4\cdot2.5^2=25\) です。順序を逆にすると \(f(g(1.5))=4\) ですが、\(g(f(1.5))=5\) です。",
 r"Arrows need not be functions. In a poset an arrow \(a\to b\) is only the fact that \(a\le b\), and in a group regarded as a category an arrow is a group element. Agreement at one input proves nothing: the two laws are checked by algebra, and the figure illustrates them.",
 r"射は関数とは限りません。半順序集合では、射 \(a\to b\) は \(a\le b\) という事実にすぎず、群を圏とみなすとき、射は群の元です。1 つの入力で一致しても証明にはなりません。2 つの法則は代数で確かめるもので、図はその例を示しています。",
 r'With \(f(x)=x+1\) and \(g(x)=2x\), are \(g\circ f\) and \(f\circ g\) equal?',r'\(f(x)=x+1\)、\(g(x)=2x\) のとき、\(g\circ f\) と \(f\circ g\) は同じですか？',
 r"No. \(g(f(x))=2x+2\), while \(f(g(x))=2x+1\). At \(x=1\) the results are 4 and 3. Associativity changes the parentheses only; swapping the arrows usually changes the result, and may leave nothing composable at all.",
 r"いいえ。\(g(f(x))=2x+2\)、\(f(g(x))=2x+1\) です。\(x=1\) ではそれぞれ 4 と 3 になります。結合律が変えるのは括弧だけです。射を入れ替えると普通は結果が変わり、そもそも合成できなくなることもあります。",
 [p('x',r'Input \(x\)',r'入力 \(x\)',-2,2,0.125,1.5),c('mode','Grouping','まとめ方',0,3,1,0,[['One by one','1 本ずつ'],[r'\(g\circ f\) first',r'\(g\circ f\) を先に'],[r'\(h\circ g\) first',r'\(h\circ g\) を先に'],[r'Insert \(\mathrm{id}_B\)',r'\(\mathrm{id}_B\) を挿入']]),c('f',r'\(f\)',r'\(f\)',0,2,1,0,[[r'\(x+1\)',r'\(x+1\)'],[r'\(2x\)',r'\(2x\)'],[r'\(x^2\)',r'\(x^2\)']]),c('g',r'\(g\)',r'\(g\)',0,2,1,1,[[r'\(x+1\)',r'\(x+1\)'],[r'\(2x\)',r'\(2x\)'],[r'\(x^2\)',r'\(x^2\)']]),c('h',r'\(h\)',r'\(h\)',0,2,1,2,[[r'\(x+1\)',r'\(x+1\)'],[r'\(2x\)',r'\(2x\)'],[r'\(x^2\)',r'\(x^2\)']])]),
L('cat-functors','2. Functors: carry a whole pattern across','2. 関手：パターンを丸ごと移す',
 r"""A functor \(F:\mathcal C\to\mathcal D\) assigns an object \(F(A)\) to each object and an arrow \(F(f):F(A)\to F(B)\) to each arrow \(f:A\to B\), and it preserves identities and composites. The cleanest place to watch this is a partially ordered set. It is a category with one arrow \(a\to b\) exactly when \(a\le b\): reflexivity supplies the identities, transitivity the composites.

Try: The source here has three objects, and you choose where each goes.

Between posets a functor is the same thing as a monotone map. If \(a\le b\) in the source but \(F(a)\not\le F(b)\) in the target, the arrow \(a\to b\) has nowhere to go, and the assignment is not a functor. If every arrow has a place, the laws hold by themselves, because the target has at most one arrow between any two objects.

A functor may collapse: the constant assignment sends all objects to one place and all arrows to its identity. It may also be full, meaning that every arrow between images comes from an arrow of the source. Elsewhere functors carry much more. The fundamental group turns continuous maps into group homomorphisms, and a linear representation is a functor from a group, seen as a category with one object, to vector spaces. Reversing the order is not a functor to the same target, but it is one to the opposite category, where every arrow is turned round.""",
 r"""関手 \(F:\mathcal C\to\mathcal D\) は、各対象に対象 \(F(A)\) を、各射 \(f:A\to B\) に射 \(F(f):F(A)\to F(B)\) を対応させ、恒等射と合成を保ちます。これを見るのにいちばんわかりやすい場所は半順序集合です。半順序集合は、\(a\le b\) のときちょうど 1 本の射 \(a\to b\) をもつ圏です。反射律が恒等射を、推移律が合成を与えます。

試す：ここでは始域に 3 つの対象があり、それぞれの行き先を選びます。

半順序集合の間の関手は、単調写像と同じものです。始域で \(a\le b\) なのに終域で \(F(a)\not\le F(b)\) なら、射 \(a\to b\) には行き先がなく、その対応は関手ではありません。すべての射に行き先があれば、終域では 2 つの対象の間の射が高々 1 本なので、法則は自動的に成り立ちます。

関手は対象をつぶしてもかまいません。定数の対応は、すべての対象を 1 か所に、すべての射をその恒等射に移します。関手が充満であるとは、像の間のどの射も始域の射から来ることです。ほかの場面では、関手はもっと多くのものを運びます。基本群は連続写像を群準同型に変え、線形表現は、対象が 1 つの圏とみなした群からベクトル空間への関手です。順序を逆にする対応は同じ終域への関手ではありませんが、すべての射の向きを逆にした反対圏への関手になります。""",
 [('Composites','合成を保つ',r"F(g\circ f)=F(g)\circ F(f)"),
  ('Identities','恒等射を保つ',r"F(\mathrm{id}_A)=\mathrm{id}_{F(A)}"),
  ('Between ordered sets','順序集合の間',r"a\le b\ \Rightarrow\ F(a)\le F(b)")],
 r"From \(0\le1\le2\) to \(0\le\dots\le4\), the assignment \(0,2,4\) is a functor, and so is the constant \(1,1,1\). The assignment \(4,2,0\) is not, since \(0\le1\) but \(4\not\le2\). A functor is a non-decreasing triple of values, so there are \(\binom{7}{3}=35\) among the \(5^3=125\) assignments.",
 r"\(0\le1\le2\) から \(0\le\dots\le4\) への対応 \(0,2,4\) は関手で、定数の \(1,1,1\) も関手です。\(4,2,0\) は、\(0\le1\) なのに \(4\not\le2\) なので関手ではありません。関手とは値の非減少な 3 つ組のことなので、\(5^3=125\) 通りの対応のうち \(\binom{7}{3}=35\) 個です。",
 r"Between general categories a functor is not determined by its values on objects, and functoriality is a real condition on composites. It is automatic here only because parallel arrows in a poset are equal. In the divisors of 12, arrows point from a divisor to its multiples, and 4 and 6 have no arrow between them in either direction.",
 r"一般の圏の間では、関手は対象での値だけでは決まらず、合成を保つことは本物の条件です。ここで自動的に成り立つのは、半順序集合では平行な射が等しいからです。12 の約数では、射は約数から倍数へ向かい、4 と 6 の間にはどちら向きの射もありません。",
 'Must a functor be one-to-one on objects?','関手は対象について単射でなければなりませんか？',
 r"No. The constant functor sends all three objects to 1 and every arrow to \(\mathrm{id}_1\), and it preserves both laws. What a functor may not do is lose the place of an arrow: the image of \(a\to b\) must be an arrow from \(F(a)\) to \(F(b)\).",
 r"いいえ。定数関手は 3 つの対象をすべて 1 に、すべての射を \(\mathrm{id}_1\) に移し、両方の法則を保ちます。関手に許されないのは、射の行き先を失うことです。\(a\to b\) の像は、\(F(a)\) から \(F(b)\) への射でなければなりません。",
 [c('src','Source','始域',0,2,1,0,[[r'\(0\le1\le2\)',r'\(0\le1\le2\)'],[r'\(1\ge0\le2\)',r'\(1\ge0\le2\)'],[r'\(0\le2\ge1\)',r'\(0\le2\ge1\)']]),c('tgt','Target','終域',0,1,1,0,[['Chain 0 to 4','0 から 4 の鎖'],['Divisors of 12','12 の約数']]),p('a',r'\(F(0)\) (position)',r'\(F(0)\)（番号）',0,5,1,0),p('b',r'\(F(1)\) (position)',r'\(F(1)\)（番号）',0,5,1,2),p('c',r'\(F(2)\) (position)',r'\(F(2)\)（番号）',0,5,1,4)]),
L('cat-naturality','3. Natural transformations: two routes, one result','3. 自然変換：2 つの道、1 つの結果',
 r"""A natural transformation \(\eta:F\Rightarrow G\) compares two functors with the same source and target. It has one component \(\eta_X:F(X)\to G(X)\) for each object, and the components must cooperate: for every arrow \(f:X\to Y\), going across by \(F(f)\) and then down by \(\eta_Y\) gives the same result as going down by \(\eta_X\) and then across by \(G(f)\).

Try: Follow one element round the square, then change \(f\) until the routes part: one counterexample is enough to reject naturality, while a proof must work for all sets and all functions at once.

The functors here are the identity functor on sets, \(X\mapsto X\), and the pairing functor \(D\), with \(D(X)=X\times X\) and \(D(f)=f\times f\). The diagonal \(\Delta_X(x)=(x,x)\) duplicates an entry, the swap exchanges two entries, and the projection forgets one. None of these looks at what an entry is, so relabeling the entries by \(f\) before or after makes no difference, and the square commutes for all 27 functions.

The last two rules fail the test. Sorting needs an order, and adding 1 needs a cyclic structure, neither of which a general function respects. Naturality is also what separates a canonical map from one that depends on a choice. A finite-dimensional vector space is isomorphic to its dual only after choosing a basis, but it is naturally isomorphic to its double dual.""",
 r"""自然変換 \(\eta:F\Rightarrow G\) は、始域と終域が同じ 2 つの関手を比べます。対象ごとに成分 \(\eta_X:F(X)\to G(X)\) が 1 つあり、それらは協調しなければなりません。どの射 \(f:X\to Y\) についても、\(F(f)\) で右へ進んでから \(\eta_Y\) で下へ進んだ結果が、\(\eta_X\) で下へ進んでから \(G(f)\) で右へ進んだ結果と一致する必要があります。

試す：1 つの要素に四角形をたどらせ、2 つの道が分かれるまで \(f\) を変えてみましょう。自然性を否定するには反例 1 つで十分ですが、証明はすべての集合とすべての関数に対して一度に通用しなければなりません。

ここでの関手は、集合の圏の恒等関手 \(X\mapsto X\) と、\(D(X)=X\times X\)、\(D(f)=f\times f\) で定まる関手 \(D\) です。対角写像 \(\Delta_X(x)=(x,x)\) は成分を複製し、交換は 2 つの成分を入れ替え、射影は片方を忘れます。どれも成分の中身を見ないので、\(f\) による名札のつけ替えを先にしても後にしても違いはなく、27 個すべての関数で四角形は可換です。

最後の 2 つの規則は、この検査に通りません。並べ替えには順序が、1 を足す操作には巡回の構造が必要ですが、一般の関数はどちらも保ちません。自然性は、標準的な写像と選択に依存する写像とを区別するものでもあります。有限次元ベクトル空間とその双対の同型は基底を選んで初めて定まりますが、二重双対との間には自然な同型があります。""",
 [r"\begin{aligned}&G(f)\circ\eta_X=\eta_Y\circ F(f)\\&\quad\text{for every } f:X\to Y\end{aligned}"],
 r"Let \(f(0)=2\), \(f(1)=0\), \(f(2)=1\). For the diagonal at \(x=0\), both routes end at \((2,2)\). For sorting at \((0,1)\), sorting first gives \((0,1)\) and then \((2,0)\), while applying \(f\) first gives \((2,0)\) and then \((0,2)\). Sorting commutes only with the \(\binom{5}{3}=10\) monotone functions.",
 r"\(f(0)=2\)、\(f(1)=0\)、\(f(2)=1\) とします。対角写像では、\(x=0\) から出発するとどちらの道も \((2,2)\) に着きます。並べ替えでは、\((0,1)\) から先に並べ替えると \((0,1)\)、次に \((2,0)\) となり、先に \(f\) を適用すると \((2,0)\)、次に \((0,2)\) となります。並べ替えと可換なのは、\(\binom{5}{3}=10\) 個の単調な関数だけです。",
 r"The figure tests one pair of sets with three elements each. It can refute naturality, but it cannot prove it. The proof for the diagonal is the one-line computation \((f\times f)(x,x)=(f(x),f(x))\), valid for any sets and any function. Naturality depends on the category: sorting is natural when the objects are ordered sets and the arrows monotone maps.",
 r"図が調べているのは、要素が 3 個ずつの 1 組の集合です。自然性を否定することはできますが、証明することはできません。対角写像についての証明は、\((f\times f)(x,x)=(f(x),f(x))\) という 1 行の計算で、どんな集合とどんな関数にも通用します。自然性は圏にもよります。対象が全順序集合で射が単調写像なら、並べ替えは自然です。",
 'Does checking one input prove naturality?','1 つの入力で確かめれば、自然性を証明できますか？',
 r"No. The condition quantifies over every arrow \(f\) and is an equation between arrows, so it must hold at every element. With \(f\) the identity, every family of maps passes. The calculation with symbols is the proof, and a figure can only find counterexamples.",
 r"いいえ。条件はすべての射 \(f\) についてのもので、しかも射の等式なので、すべての要素で成り立たなければなりません。\(f\) が恒等写像なら、どんな写像の族でも通ってしまいます。証明は記号の計算であり、図にできるのは反例を見つけることだけです。",
 [c('eta','Family','写像の族',0,4,1,0,[[r'Diagonal \(\Delta\)',r'対角 \(\Delta\)'],['Swap','交換'],['Projection','射影'],['Sort','並べ替え'],['Add 1','1 を足す']]),p('f0',r'\(f(0)\)',r'\(f(0)\)',0,2,1,2),p('f1',r'\(f(1)\)',r'\(f(1)\)',0,2,1,0),p('f2',r'\(f(2)\)',r'\(f(2)\)',0,2,1,1),p('i','First entry','第 1 成分',0,2,1,0),p('j','Second entry (pairs)','第 2 成分（組の場合）',0,2,1,1)]),
L('cat-limits','4. Limits and colimits: exactly one way through','4. 極限と余極限：通り道はちょうど 1 つ',
 r"""In sets the product \(X\times Y\) is the set of ordered pairs. The categorical description never mentions pairs. It says that for every set \(T\) with maps \(p:T\to X\) and \(q:T\to Y\) there is exactly one map \(\langle p,q\rangle:T\to X\times Y\) whose projections are \(p\) and \(q\).

Try: Remove an element from the limit, or double one, and see whether existence or uniqueness fails.

A limit generalizes this to any diagram. A cone is an object with maps to every object of the diagram that agree along its arrows, and the limit is the cone through which every other cone factors in exactly one way. For two parallel maps the limit is the equalizer, the elements where \(f\) and \(g\) agree. For two maps into a common \(Z\) it is the pullback, the pairs with \(f(x)=g(y)\); preimages and intersections are special cases.

Reverse every arrow and limits become colimits. The coproduct is the disjoint union, the coequalizer is \(X\) with \(f(s)\) and \(g(s)\) glued for every \(s\), and the pushout glues two sets along a third. That is also how spaces are glued in topology.

The words exactly one have two halves, and the experiment breaks them separately. Remove an element from a limit and some cone has no way through: existence fails. Double an element and some cone has two ways: uniqueness fails. Only the true limit matches the count of cones for every test set, and that forces any two limits of one diagram to be isomorphic in a unique way.""",
 r"""集合の圏の積 \(X\times Y\) は、順序対の集合です。圏論による記述は、順序対には触れません。写像 \(p:T\to X\) と \(q:T\to Y\) をもつどの集合 \(T\) についても、射影が \(p\) と \(q\) になる写像 \(\langle p,q\rangle:T\to X\times Y\) がちょうど 1 つある、と述べます。

試す：極限の要素を 1 つ取り除くか複製して、存在と一意性のどちらが成り立たなくなるかを見てください。

極限は、これを任意の図式へ一般化したものです。錐とは、図式のすべての対象への写像をもち、それらが図式の射と整合している対象のことで、極限とは、ほかのどの錐もちょうど 1 通りに経由する錐です。平行な 2 つの写像の極限はイコライザで、\(f\) と \(g\) が一致する要素の集合です。共通の \(Z\) への 2 つの写像の極限は引き戻しで、\(f(x)=g(y)\) となる組の集合です。逆像や共通部分はその特別な場合です。

すべての射の向きを逆にすると、極限は余極限になります。余積は非交和、コイコライザは \(X\) のすべての \(f(s)\) と \(g(s)\) を貼り合わせたもの、押し出しは 2 つの集合を 3 つ目の集合に沿って貼り合わせたものです。位相空間の貼り合わせも同じ仕組みです。

「ちょうど 1 つ」という言葉には 2 つの半分があり、実験ではそれぞれを別々に壊します。極限から要素を 1 つ取り除くと、通り道のない錐が現れ、存在が成り立ちません。要素を 1 つ複製すると、通り道が 2 つある錐が現れ、一意性が成り立ちません。すべてのテスト集合で錐の個数と一致するのは本来の極限だけです。そのため、同じ図式の 2 つの極限は唯一の仕方で同型になります。""",
 [('Maps into a limit','極限への写像',r"\mathrm{Hom}(T,\lim D)\cong\mathrm{Cones}(T,D)"),
  ('Maps out of a colimit','余極限からの写像',r"\mathrm{Hom}(\operatorname{colim}D,T)\cong\mathrm{Cocones}(D,T)")],
 r"With sample 1, \(f=(0,1,1,2)\) and \(g=(0,1,1)\). The value 0 gives \(1\cdot1\) pair, the value 1 gives \(2\cdot2\) pairs and the value 2 none, so the pullback has 5 elements. A two-point \(T\) has \(5^2=25\) cones. With one element removed only \(4^2=16\) maps are left, and with one doubled there are \(6^2=36\).",
 r"標本 1 では \(f=(0,1,1,2)\)、\(g=(0,1,1)\) です。値 0 から \(1\cdot1\) 個、値 1 から \(2\cdot2\) 個の組ができ、値 2 からはできないので、引き戻しの要素は 5 個です。2 点集合 \(T\) からの錐は \(5^2=25\) 個です。要素を 1 つ除くと写像は \(4^2=16\) 個しか残らず、1 つ複製すると \(6^2=36\) 個になります。",
 r"Limits need not exist in every category: finite sets have no infinite products. They also look different from place to place. In a poset the product is the meet and the coproduct the join. In vector spaces the product and the coproduct of two spaces are the same direct sum. The points of a coequalizer are whole classes, and one gluing can force others through a chain.",
 r"極限がどの圏にもあるとは限りません。有限集合の圏には、無限個の積がありません。圏によって姿も変わります。半順序集合では、積は交わり、余積は結びです。ベクトル空間では、2 つの空間の積と余積は同じ直和です。コイコライザの点は類全体であり、1 つの貼り合わせが連鎖してほかの貼り合わせを強いることもあります。",
 'Why is exactly one stronger than at least one?','「ちょうど 1 つ」が「少なくとも 1 つ」より強いのはなぜですか？',
 r"Existence gives a way to combine \(p\) and \(q\). Uniqueness says that the two projections completely determine the combination. Without it the object could carry extra information that no projection sees, as the doubled element does, and it would not be determined up to isomorphism.",
 r"存在は、\(p\) と \(q\) を組み合わせる方法を保証します。一意性は、その組合せが 2 つの射影だけで完全に決まることを述べます。一意性がないと、複製した要素のように、どの射影にも見えない余分な情報が残る可能性があり、対象は同型を除いて決まらなくなります。",
 [c('shape','Construction','構成',0,5,1,2,[['Product','積'],['Equalizer','イコライザ'],['Pullback','引き戻し'],['Coproduct','余積'],['Coequalizer','コイコライザ'],['Pushout','押し出し']]),c('apex','Candidate','候補',0,2,1,0,[['The true one','本来のもの'],['Too small','小さすぎる'],['Too big','大きすぎる']]),p('seed','Sample maps','写像の標本',1,20,1,1)]),
L('cat-adjunctions','5. Adjunctions: one region, read two ways','5. 随伴：1 つの領域を 2 通りに読む',
 r"""Functors \(F:\mathcal C\to\mathcal D\) and \(G:\mathcal D\to\mathcal C\) are adjoint, written \(F\dashv G\), when arrows \(F(A)\to B\) correspond one to one, and naturally, to arrows \(A\to G(B)\). Between posets there is at most one arrow, so the bijection becomes an equivalence of inequalities: \(F(p)\le q\) exactly when \(p\le G(q)\).

Try: Read the shaded region up a column and along a row, and find where \(F(p)\) and \(G(q)\) sit.

The figure shades the pairs for which the first inequality holds. Read upward in a column, the shading starts at \(F(p)\). Read along a row, it stops at \(G(q)\), the largest \(p\) with \(F(p)\le q\). The two functors are one region described by its columns and by its rows, so each determines the other. For \(F(p)=2p\) the right adjoint is division by 2 rounded down.

Two consequences are visible at once: the unit \(p\le GF(p)\) and the counit \(FG(q)\le q\). There is also an obstruction. A left adjoint preserves every colimit, and in a chain the empty colimit is the least element, so if \(F(0)>0\) some rows are empty and \(G\) cannot exist.

The same pattern runs through mathematics. Linear maps out of the free vector space on a set \(S\) are functions out of \(S\), so free is left adjoint to forgetting the linear structure. Functions \(X\times A\to B\) are functions \(X\to B^A\), which is currying. For subsets, the image is left adjoint to the preimage. In each case one side is the easy place to build and the other the easy place to compute.""",
 r"""関手 \(F:\mathcal C\to\mathcal D\) と \(G:\mathcal D\to\mathcal C\) が随伴である（\(F\dashv G\) と書きます）とは、射 \(F(A)\to B\) と射 \(A\to G(B)\) が 1 対 1 に、しかも自然に対応することです。半順序集合の間では射が高々 1 本なので、この全単射は不等式の同値になります。\(F(p)\le q\) であることと \(p\le G(q)\) であることが同値です。

試す：塗られた領域を列に沿って上へ、行に沿って横へ読み、\(F(p)\) と \(G(q)\) の位置を見つけてください。

図では、最初の不等式が成り立つ組を塗っています。列を下から上へ読むと、塗りは \(F(p)\) から始まります。行に沿って読むと、\(F(p)\le q\) を満たす最大の \(p\)、つまり \(G(q)\) で終わります。2 つの関手は、1 つの領域を列で表したものと行で表したものであり、一方が他方を決めます。\(F(p)=2p\) の右随伴は、2 で割って切り捨てる操作です。

ここから 2 つの帰結がすぐに見えます。単位 \(p\le GF(p)\) と余単位 \(FG(q)\le q\) です。障害もあります。左随伴はすべての余極限を保ち、鎖での空の余極限は最小元です。そのため \(F(0)>0\) なら空の行ができ、\(G\) は存在できません。

同じ形は数学のいたるところに現れます。集合 \(S\) 上の自由ベクトル空間から出る線形写像は \(S\) から出る関数と同じなので、自由な構成は線形構造を忘れる関手の左随伴です。関数 \(X\times A\to B\) は関数 \(X\to B^A\) と同じで、これがカリー化です。部分集合については、像が逆像の左随伴です。どの場合も、一方の側は構成しやすく、もう一方の側は計算しやすい場所です。""",
 [('Adjunction','随伴',r"\mathrm{Hom}_{\mathcal D}(FA,B)\cong\mathrm{Hom}_{\mathcal C}(A,GB)"),
  ('Between ordered sets','順序集合の間',r"F(p)\le q\iff p\le G(q)")],
 r"Choose the steps map, with values \(F=(0,1,1,4,7)\), and \(q=3\). The largest \(p\) with \(F(p)\le3\) is 2, so \(G(3)=2\). The counit reads \(FG(3)=F(2)=1\le3\). At \(p=1\) the unit reads \(1\le GF(1)=G(1)=2\), and applying \(F\) once more returns \(F(2)=1=F(1)\).",
 r"値が \(F=(0,1,1,4,7)\) の「階段」を選び、\(q=3\) とします。\(F(p)\le3\) を満たす最大の \(p\) は 2 なので \(G(3)=2\) です。余単位は \(FG(3)=F(2)=1\le3\) となります。\(p=1\) での単位は \(1\le GF(1)=G(1)=2\) で、もう一度 \(F\) を適用すると \(F(2)=1=F(1)\) に戻ります。",
 r"Adjoint functors are not inverse to each other: \(GF(p)\) can be larger than \(p\), and \(FG(q)\) smaller than \(q\). For general categories the correspondence is a bijection of sets of arrows and must be natural in both variables. That \(F\) preserves colimits is necessary for a right adjoint, but in large categories it is not sufficient without a further size condition.",
 r"随伴関手は互いの逆ではありません。\(GF(p)\) は \(p\) より大きいことがあり、\(FG(q)\) は \(q\) より小さいことがあります。一般の圏では、この対応は射の集合の間の全単射で、両方の変数について自然でなければなりません。右随伴をもつには \(F\) が余極限を保つ必要がありますが、大きな圏では、さらに大きさについての条件がないと十分ではありません。",
 'Can a functor have two different right adjoints?','1 つの関手が、異なる 2 つの右随伴をもつことはありますか？',
 r"Only up to isomorphism, and in a poset not at all. If \(G\) and \(G'\) both work, then \(p\le G(q)\iff F(p)\le q\iff p\le G'(q)\) for all \(p\). Taking \(p=G(q)\) and then \(p=G'(q)\) gives both inequalities, so the two are equal. In general the same argument is the Yoneda lemma.",
 r"同型を除いて 1 つだけで、半順序集合ではまったく同じものになります。\(G\) と \(G'\) がどちらも条件を満たすなら、すべての \(p\) で \(p\le G(q)\iff F(p)\le q\iff p\le G'(q)\) です。\(p=G(q)\)、次に \(p=G'(q)\) とすると両向きの不等式が得られるので、2 つは等しくなります。一般の場合、同じ議論が米田の補題です。",
 [c('map',r'Starting \(F\)',r'最初の \(F\)',0,2,1,1,[[r'\(F(p)=2p\)',r'\(F(p)=2p\)'],['Steps','階段'],[r'\(F(0)>0\)',r'\(F(0)>0\)']]),p('p',r'\(p\)',r'\(p\)',0,4,1,1),p('q',r'\(q\)',r'\(q\)',0,8,1,3)]),
L('cat-yoneda','6. The Yoneda lemma: one element decides everything','6. 米田の補題：1 つの要素がすべてを決める',
 r"""Fix an object \(A\). The functor \(\mathrm{Hom}(A,-)\) sends \(X\) to the set of arrows \(A\to X\). The Yoneda lemma says that natural transformations \(\mathrm{Hom}(A,-)\Rightarrow F\), for any set-valued functor \(F\), correspond exactly to the elements of \(F(A)\): send \(\alpha\) to \(\alpha_A(\mathrm{id}_A)\). The proof is one naturality square. Every \(h:A\to X\) equals \(h\circ\mathrm{id}_A\), so \(\alpha_X(h)=F(h)(\alpha_A(\mathrm{id}_A))\), and the single element fixes all values.

Try: In free mode, choose images for the edge and its two ends separately. In the other mode, move only the edge and watch the ends follow.

Graphs make this concrete. A directed graph is a set of edges, a set of vertices and two functions, source and target, so it is a set-valued functor on a small category with two objects, \(E\) and \(V\), and two arrows \(E\rightrightarrows V\). The functor represented by \(E\) is the graph \(y(E)\) with one edge \(e\) and its two ends, and a natural transformation \(y(E)\Rightarrow G\) is a graph map. The lemma predicts one for each edge of \(G\).

In free mode you choose images for \(e\), \(s\) and \(t\) separately, and nearly every choice tears the arrow. In the other mode you move only \(e\), and the ends must follow. The consequence is a point of view: an object is known by all the maps into it, or all the maps out of it. The second and third graphs receive equally many maps from a vertex, an edge and a two-step path, but maps from a directed triangle tell them apart.""",
 r"""対象 \(A\) を固定します。関手 \(\mathrm{Hom}(A,-)\) は、\(X\) を射 \(A\to X\) の集合に移します。米田の補題は、集合に値をもつ任意の関手 \(F\) について、自然変換 \(\mathrm{Hom}(A,-)\Rightarrow F\) が \(F(A)\) の要素とちょうど対応することを述べます。対応は \(\alpha\) を \(\alpha_A(\mathrm{id}_A)\) に移すものです。証明は 1 つの自然性の四角形です。どの \(h:A\to X\) も \(h\circ\mathrm{id}_A\) に等しいので \(\alpha_X(h)=F(h)(\alpha_A(\mathrm{id}_A))\) となり、1 つの要素がすべての値を決めます。

試す：自由モードでは、辺と両端の像を別々に選んでください。もう一方のモードでは、辺だけを動かして両端が従う様子を見てください。

グラフで具体的に見てみましょう。有向グラフは、辺の集合、頂点の集合、そして始点と終点という 2 つの関数からなります。つまり、2 つの対象 \(E\)、\(V\) と 2 本の射 \(E\rightrightarrows V\) からなる小さな圏の上の、集合に値をもつ関手です。\(E\) が表現する関手は、1 本の辺 \(e\) とその両端からなるグラフ \(y(E)\) で、自然変換 \(y(E)\Rightarrow G\) はグラフの写像です。補題は、それが \(G\) の辺ごとに 1 つあると予言します。

自由モードでは \(e\)、\(s\)、\(t\) の像を別々に選べますが、ほとんどの選び方で矢印がばらばらになります。もう一方のモードで動かせるのは \(e\) だけで、両端はそれに従います。ここから 1 つの見方が得られます。対象は、そこへ入るすべての写像、またはそこから出るすべての写像によってわかります。2 番目と 3 番目のグラフでは、頂点、辺、長さ 2 の道からの写像の個数がそれぞれ等しくなりますが、有向三角形からの写像が 2 つを区別します。""",
 [('Yoneda lemma','米田の補題',r"\begin{aligned}&\mathrm{Nat}\big(\mathrm{Hom}(A,-),F\big)\cong F(A)\\&\quad\alpha\mapsto\alpha_A(\mathrm{id}_A)\end{aligned}"),
  ('The element fixes every value','要素がすべての値を決める',r"\alpha_X(h)=F(h)\big(\alpha_A(\mathrm{id}_A)\big)")],
 r"The first graph has 6 edges and 4 vertices. There are \(6\cdot4\cdot4=96\) ways to choose images of \(e\), \(s\) and \(t\), and only 6 are natural. For the edge \(e_3\) from 2 to 0, the natural choice is \(s\mapsto2\), \(t\mapsto0\). Taking \(F=\mathrm{Hom}(A,-)\) as well, for a group seen as a category with one object, the lemma becomes Cayley's theorem.",
 r"最初のグラフには辺が 6 本、頂点が 4 個あります。\(e\)、\(s\)、\(t\) の像の選び方は \(6\cdot4\cdot4=96\) 通りで、そのうち自然なものは 6 個だけです。2 から 0 への辺 \(e_3\) では、自然な選び方は \(s\mapsto2\)、\(t\mapsto0\) です。対象が 1 つの圏とみなした群で \(F\) も \(\mathrm{Hom}(A,-)\) にとると、補題はケイリーの定理になります。",
 r"Two graphs that agree on a few test objects need not be isomorphic. The Yoneda principle uses all test objects, and it asks the bijections to be natural, not merely equal in number. Here graph maps may send several vertices to one place, so a loop receives a map from every directed cycle.",
 r"いくつかのテスト対象で一致しても、2 つのグラフが同型とは限りません。米田の原理はすべてのテスト対象を使い、しかも個数が等しいだけでなく、全単射が自然であることを求めます。ここでのグラフの写像は、複数の頂点を 1 か所に移してもかまいません。そのため、ループにはどの有向閉路からも写像があります。",
 r'How many natural transformations are there from \(X\mapsto X\times X\) to itself on sets?',r'集合の圏で、\(X\mapsto X\times X\) から自分自身への自然変換はいくつありますか？',
 r"Four. The functor is \(\mathrm{Hom}(2,-)\) for a two-element set \(2\), so by the Yoneda lemma they correspond to the elements of \(2\times2\). They are the identity, the swap, \((x,y)\mapsto(x,x)\) and \((x,y)\mapsto(y,y)\). Sorting is not on the list, in agreement with experiment 3.",
 r"4 つです。この関手は 2 元集合 \(2\) についての \(\mathrm{Hom}(2,-)\) なので、米田の補題により \(2\times2\) の要素と対応します。恒等変換、交換、\((x,y)\mapsto(x,x)\)、\((x,y)\mapsto(y,y)\) の 4 つです。並べ替えは含まれず、実験 3 の結果と一致します。",
 [c('graph',r'Graph \(G\)',r'グラフ \(G\)',0,2,1,0,[['Six edges','6 本の辺'],['4-cycle','4 頂点の閉路'],['Triangle and loop','三角形とループ']]),c('mode','Choice','選び方',0,1,1,0,[['Ends follow the edge','両端は辺に従う'],['Free','自由']]),p('e',r'Edge \(e\mapsto e_i\)',r'辺 \(e\mapsto e_i\)',0,5,1,3),p('s',r'\(s\) (free mode)',r'\(s\)（自由モード）',0,3,1,1),p('t',r'\(t\) (free mode)',r'\(t\)（自由モード）',0,3,1,0)])])
