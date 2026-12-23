# Addition by hand: group actions and the Sylow theorems (exec'd by build.py). Lab 1 is 3D.
add_expansion('group-actions','Group actions and the Sylow theorems','群作用とシローの定理',r"""A group acts on a set when each element \(g\) moves the points of the set, \(x\mapsto g\cdot x\), in a way that respects the multiplication: \(e\cdot x=x\) and \(g\cdot(h\cdot x)=(gh)\cdot x\). The definition turns a group into something you can watch. The rotations of a die act on its faces, edges and corners; the rotations and flips of a bracelet act on the ways of coloring its beads; and every group acts on itself by conjugation, \(x\mapsto gxg^{-1}\).

An action splits the set into orbits \(Gx=\{gx:g\in G\}\), the places \(x\) can be carried to, and gives each point its stabilizer \(G_x=\{g:gx=x\}\), a subgroup. The orbit-stabilizer theorem is the basic count: the elements sending \(x\) to a given point \(y\) form exactly one left coset \(gG_x\), so \(|Gx|=[G:G_x]=|G|/|G_x|\) for a finite group.

Two counting tools follow. Burnside's lemma counts orbits by averaging fixed points, \(|X/G|=\frac1{|G|}\sum_g|\mathrm{Fix}(g)|\), which turns the question of how many different necklaces there are into arithmetic. Applied to conjugation, where the orbits are the conjugacy classes and the stabilizers are the centralizers, orbit-stabilizer gives the class equation \(|G|=|Z(G)|+\sum_i[G:C_G(x_i)]\), one term for each class with more than one element.

From it follow the fact that a group of prime-power order has a non-trivial center and, through actions on subsets and on cosets, the three Sylow theorems: if \(|G|=p^am\) with \(p\nmid m\), subgroups of order \(p^a\) exist, they are all conjugate, every \(p\)-subgroup lies in one of them, and their number \(n_p\) divides \(m\) and is \(\equiv1\pmod p\). These are the main tools for taking a finite group apart knowing only its order: they show, for instance, that every group of order 15 is cyclic and that no group of order 20 is simple.

The experiments turn a real die and watch orbits and cosets line up, count colorings with Burnside's lemma and check the count by listing them, and draw the class equation and the Sylow subgroups of twelve groups of order at most 24.""",r"""群が集合に作用するとは、各元 \(g\) が集合の点を \(x\mapsto g\cdot x\) と動かし、その動かし方が積と両立していること、つまり \(e\cdot x=x\) と \(g\cdot(h\cdot x)=(gh)\cdot x\) が成り立つことです。この定義によって、群は目で見られるものになります。サイコロの回転はその面・辺・角に作用し、ブレスレットの回転と裏返しはビーズの塗り方に作用し、どの群も共役 \(x\mapsto gxg^{-1}\) によって自分自身に作用します。

作用は集合を軌道 \(Gx=\{gx:g\in G\}\)、つまり \(x\) を運べる場所の全体に分け、各点に固定部分群 \(G_x=\{g:gx=x\}\) という部分群を対応させます。基本となる数え方が軌道・固定部分群定理です。\(x\) を決まった点 \(y\) へ送る元の全体はちょうど一つの左剰余類 \(gG_x\) になるので、有限群なら \(|Gx|=[G:G_x]=|G|/|G_x|\) です。

ここから二つの数え方の道具が得られます。バーンサイドの補題は固定点の数の平均で軌道を数えます。\(|X/G|=\frac1{|G|}\sum_g|\mathrm{Fix}(g)|\) で、異なるネックレスが何通りあるかという問いが計算問題に変わります。共役による作用に当てはめると、軌道は共役類、固定部分群は中心化群になり、軌道・固定部分群定理から類等式 \(|G|=|Z(G)|+\sum_i[G:C_G(x_i)]\) が得られます。和は 2 個以上の元をもつ類にわたります。

ここから、素数べき位数の群の中心は自明でないことが従い、さらに部分集合や剰余類への作用を通して、シローの三つの定理が得られます。\(|G|=p^am\)、\(p\nmid m\) のとき、位数 \(p^a\) の部分群が存在し、それらはすべて共役で、どの \(p\) 部分群もそのどれかに含まれ、その個数 \(n_p\) は \(m\) を割り切り \(\equiv1\pmod p\) を満たします。これらは位数だけを手がかりに有限群を分解するための主要な道具で、たとえば位数 15 の群はすべて巡回群であること、位数 20 の単純群はないことが示せます。

ここでの実験では、本物のサイコロを回して軌道と剰余類が並ぶ様子を見たり、バーンサイドの補題で塗り方を数えて列挙で確かめたり、位数 24 以下の 12 個の群について類等式とシロー部分群を描いたりできます。""",'foundations','Groups, subgroups, cosets and Lagrange\'s theorem; permutations and cycle notation; divisibility and congruences','群、部分群、剰余類とラグランジュの定理、置換と巡回表示、整除と合同式','K. Conrad · Expository papers in group theory: group actions and the Sylow theorems (University of Connecticut)','https://kconrad.math.uconn.edu/blurbs/',[
L('ga-cube-rotations','1. Orbits and stabilizers on a die','1. サイコロの上の軌道と固定部分群',
 r"""The rotations of a cube form a group \(O\) of order 24: the identity, nine turns about the three axes through opposite face centers (\(90^\circ\), \(180^\circ\), \(270^\circ\)), eight turns of \(120^\circ\) and \(240^\circ\) about the four long diagonals, and six half turns about the axes through midpoints of opposite edges. \(O\) acts on the 6 faces, the 12 edges and the 8 vertices of a die, each named here by the faces that meet there.

Try: Choose a face, an edge or a vertex, and see which turns leave it in place and where the others carry it.

Choose an object \(x\). Its stabilizer is made of the turns about the axis through \(x\): 4 of them for a face, 2 for an edge, 3 for a vertex. Its orbit under all of \(O\) is every object of that kind, and \(6\cdot4=12\cdot2=8\cdot3=24\).

The table shows why the product is always the order of the group: file each rotation \(g\) under the point \(gx\). The rotations in the column of \(y\) are \(g_0H_x\) for any one \(g_0\) with \(g_0x=y\), a left coset of the stabilizer, so all the columns have the same length.

Restrict to a subgroup \(H\), such as the 12 rotations of the tetrahedron inscribed in the die or the 8 that keep the axis through faces 1 and 6, and the orbits break into pieces of different sizes, yet each still satisfies \(|Hx|\,|H_x|=|H|\). Drag the gold handle \(gx\) to another orange object: the die turns by a rotation that carries \(x\) there, and only points of the orbit can be reached.""",
 r"""立方体の回転は位数 24 の群 \(O\) をなします。内訳は、恒等変換、向かい合う面の中心を通る 3 本の軸のまわりの 9 個の回転（\(90^\circ\)、\(180^\circ\)、\(270^\circ\)）、4 本の長い対角線のまわりの \(120^\circ\) と \(240^\circ\) の 8 個の回転、そして向かい合う辺の中点を通る軸のまわりの 6 個の半回転です。\(O\) はサイコロの 6 個の面、12 本の辺、8 個の頂点に作用します。ここではそれぞれを、そこに集まる面の目で呼びます。

試す：面、辺、頂点のどれかを選び、どの回転がそれを動かさず、ほかの回転がそれをどこへ運ぶかを見てください。

対象 \(x\) を一つ選びましょう。その固定部分群は \(x\) を通る軸のまわりの回転からなり、面なら 4 個、辺なら 2 個、頂点なら 3 個です。\(O\) 全体による軌道はその種類の対象すべてで、\(6\cdot4=12\cdot2=8\cdot3=24\) です。

積がいつも群の位数になる理由を見せるのが右の表です。各回転 \(g\) を点 \(gx\) の列に入れます。\(y\) の列に入る回転は、\(g_0x=y\) となる \(g_0\) を一つ選べば \(g_0H_x\)、つまり固定部分群の左剰余類なので、どの列も同じ長さになります。

サイコロに内接する正四面体の 12 個の回転や、面 1 と 6 を通る軸を保つ 8 個の回転のような部分群 \(H\) に制限すると、軌道は大きさの異なるいくつかの部分に割れますが、どれも \(|Hx|\,|H_x|=|H|\) を満たします。金色のハンドル \(gx\) を別のオレンジの対象へドラッグしてください。サイコロは \(x\) をそこへ運ぶ回転で回ります。たどり着けるのは軌道の点だけです。""",
 [('Action','作用',r"g\cdot(h\cdot x)=(gh)\cdot x"),
  ('Orbit and stabilizer','軌道と固定部分群',r"\begin{aligned}Gx&=\{gx:g\in G\}\\G_x&=\{g\in G:gx=x\}\end{aligned}"),
  ('Same image, same coset','同じ像と同じ剰余類',r"gx=g'x\iff g^{-1}g'\in G_x"),
  ('Orbit-stabilizer theorem','軌道・固定部分群定理',r"|Gx|\,|G_x|=|G|")],
 r"Take \(x\) to be the vertex 123, where faces 1, 2 and 3 meet. The rotations fixing it turn about the long diagonal through 123 and 456 by \(0^\circ\), \(120^\circ\), \(240^\circ\), so \(|O_x|=3\) and the orbit has \(24/3=8\) vertices: all of them. The tetrahedral subgroup \(T\) of order 12 still contains those three turns, so \(|T_x|=3\) and the orbit of 123 under \(T\) has \(12/3=4\) vertices, \(\{123,145,246,356\}\), the corners of one inscribed tetrahedron. The other four vertices form the second orbit.",
 r"\(x\) を面 1、2、3 が集まる頂点 123 とします。これを動かさない回転は、123 と 456 を通る長い対角線のまわりの \(0^\circ\)、\(120^\circ\)、\(240^\circ\) の回転なので \(|O_x|=3\) で、軌道は \(24/3=8\) 個、つまりすべての頂点です。位数 12 の正四面体部分群 \(T\) もこの三つの回転を含むので \(|T_x|=3\) で、\(T\) による 123 の軌道は \(12/3=4\) 個の頂点 \(\{123,145,246,356\}\)、つまり内接する一つの正四面体の頂点です。残りの 4 個の頂点がもう一つの軌道になります。",
 r"Orbit-stabilizer counts group elements, not motions you can tell apart by looking at \(x\): different rotations can carry \(x\) to the same place, and two such rotations differ by an element of the stabilizer. Only rotations are used. The full symmetry group of the cube, reflections included, has order 48, and in it the stabilizer of a face has order 8. The die has 1, 2, 3 counterclockwise around their common corner, as on most Western dice; its mirror image would give the same counts.",
 r"軌道・固定部分群定理が数えるのは群の元であって、\(x\) を見て区別できる動きではありません。異なる回転が \(x\) を同じ場所へ運ぶことがあり、そのような二つの回転は固定部分群の元だけ違います。ここで使うのは回転だけです。鏡映を含めた立方体の対称性の群全体は位数 48 で、そこでは面の固定部分群の位数は 8 です。このサイコロでは、多くの欧米のサイコロと同じく、1、2、3 が共通の角のまわりに反時計回りに並んでいます。鏡に映したサイコロでも、数え方の結果は同じです。",
 'Why does every orbit size divide the order of the group?','軌道の大きさがいつも群の位数を割り切るのはなぜですか？',
 r"Because \(|Gx|=|G|/|G_x|\), and the stabilizer \(G_x\) is a subgroup, whose order divides \(|G|\) by Lagrange's theorem. Equivalently, the orbit is in bijection with the left cosets of \(G_x\), and the number of cosets is the index \([G:G_x]\).",
 r"\(|Gx|=|G|/|G_x|\) で、固定部分群 \(G_x\) は部分群なので、ラグランジュの定理によりその位数は \(|G|\) を割り切るからです。言いかえると、軌道は \(G_x\) の左剰余類と一対一に対応し、剰余類の個数は指数 \([G:G_x]\) です。",
 [c('grp',r'Acting group \(H\)',r'作用する群 \(H\)',0,5,1,0,[[r'\(O\), 24',r'\(O\)、24'],[r'\(T\), 12',r'\(T\)、12'],[r'\(D_4\), 8',r'\(D_4\)、8'],[r'\(D_3\), 6',r'\(D_3\)、6'],[r'\(C_4\), 4',r'\(C_4\)、4'],[r'\(C_3\), 3',r'\(C_3\)、3']]),c('obj','Objects','対象',0,2,1,0,[['Faces','面'],['Edges','辺'],['Vertices','頂点']]),p('x',r'Chosen object \(x\) (position in the list)',r'選ぶ対象 \(x\)（一覧での番号）',0,11,1,0),p('g',r'Element \(g\) (position in the group)',r'元 \(g\)（群での番号）',0,23,1,3)]),
L('ga-burnside','2. Burnside: counting necklaces and colored cubes','2. バーンサイドの補題：ネックレスと色つき立方体を数える',
 r"""How many different necklaces of 6 beads can be made from beads of 2 colors? There are \(2^6=64\) strings of colors, but a necklace can be turned, so strings that differ by a rotation are the same necklace: the question asks for the number of orbits of the rotation group \(C_6\) on the 64 colorings.

Try: Change the number of beads or colors, switch between necklaces, bracelets and cubes, and watch the fixed-point counts.

Burnside's lemma counts orbits without listing them: their number is the average number of colorings fixed by a group element. For coloring problems the fixed points are easy to count. An element \(g\) fixes a coloring exactly when the coloring is constant on every cycle of \(g\) on the beads, so with \(k\) colors \(|\mathrm{Fix}(g)|=k^{c(g)}\), where \(c(g)\) is the number of cycles.

The rotation by \(j\) places has \(\gcd(n,j)\) cycles, which gives \(\frac1n\sum_jk^{\gcd(n,j)}\) necklaces. Adding the \(n\) reflections of the dihedral group \(D_n\) counts bracelets, which may also be turned over, and the 24 rotations of a die acting on its faces count colored cubes.

The proof is a double count of the pairs \((g,x)\) with \(gx=x\): summed over \(g\) it is \(\sum_g|\mathrm{Fix}(g)|\); summed over \(x\) it is \(\sum_x|G_x|\), and the \(|G|/|G_x|\) points of one orbit contribute exactly \(|G|\) between them. Each card shows one group element and its cycles, the bars are the fixed-point counts, and their average is checked against a complete listing of the orbits whenever the listing is short enough to do.""",
 r"""2 色のビーズ 6 個で、異なるネックレスは何通り作れるでしょうか。色の並びは \(2^6=64\) 通りありますが、ネックレスは回せるので、回転で移り合う並びは同じネックレスです。問われているのは、回転群 \(C_6\) が 64 通りの塗り方に作用するときの軌道の数です。

試す：ビーズや色の数を変え、ネックレス、ブレスレット、立方体を切り替えて、固定点の数の変化を見てください。

バーンサイドの補題は、列挙せずに軌道を数えます。軌道の数は、群の元が固定する塗り方の数の平均に等しいのです。塗り分けの問題では固定点が簡単に数えられます。元 \(g\) が塗り方を固定するのは、ビーズの上の \(g\) の各巡回で色が一定のときに限るので、\(k\) 色なら \(|\mathrm{Fix}(g)|=k^{c(g)}\) です。\(c(g)\) は巡回の数です。

\(j\) 個ずらす回転の巡回は \(\gcd(n,j)\) 個なので、ネックレスは \(\frac1n\sum_jk^{\gcd(n,j)}\) 通りです。二面体群 \(D_n\) の \(n\) 個の鏡映を加えると、裏返してもよいブレスレットが数えられ、サイコロの 24 個の回転を面に作用させると色つき立方体が数えられます。

証明は \(gx=x\) となる組 \((g,x)\) の二通りの数え上げです。\(g\) ごとに足せば \(\sum_g|\mathrm{Fix}(g)|\)、\(x\) ごとに足せば \(\sum_x|G_x|\) で、一つの軌道の \(|G|/|G_x|\) 個の点を合わせるとちょうど \(|G|\) になります。カードは群の元とその巡回を一つずつ示し、棒は固定点の数です。列挙が十分短いときは、その平均を軌道の完全な列挙と照らし合わせています。""",
 [("Burnside's lemma",'バーンサイドの補題',r"|X/G|=\frac1{|G|}\sum_{g\in G}|\mathrm{Fix}(g)|"),
  ('Fixed colorings','固定される塗り方',r"|\mathrm{Fix}(g)|=k^{c(g)}"),
  ('Necklaces','ネックレス',r"N_{C_n}(k)=\frac1n\sum_{j=0}^{n-1}k^{\gcd(n,j)}"),
  ('Colored cubes','色つき立方体',r"N_{\text{cube}}(k)=\frac{k^6+3k^4+12k^3+8k^2}{24}")],
 r"Bracelets of 6 beads in 2 colors, with the group \(D_6\) of order 12. The rotations by 0 to 5 places have \(6,1,2,3,2,1\) cycles and fix \(64,2,4,8,4,2\) colorings, 84 in all. The three reflections through opposite beads have 4 cycles each and the three through opposite gaps have 3, so they fix \(3\cdot16+3\cdot8=72\). There are \((84+72)/12=13\) bracelets, against \(84/6=14\) necklaces: one pair of necklaces are mirror images of each other but not rotations of each other, and turning over makes them one bracelet.",
 r"2 色のビーズ 6 個のブレスレットを、位数 12 の群 \(D_6\) で数えます。0 から 5 個ずらす回転の巡回はそれぞれ \(6,1,2,3,2,1\) 個で、固定する塗り方は \(64,2,4,8,4,2\) 通り、合計 84 です。向かい合うビーズを通る 3 個の鏡映は巡回が 4 個ずつ、向かい合うすき間を通る 3 個の鏡映は 3 個ずつなので、固定するのは \(3\cdot16+3\cdot8=72\) 通りです。ブレスレットは \((84+72)/12=13\) 通りで、ネックレスの \(84/6=14\) 通りより一つ少なくなります。鏡像どうしだが回転では移り合わないネックレスが一組あり、裏返しを許すとそれが一つのブレスレットになるからです。",
 r"The lemma counts orbits of the whole set it is given. To count, say, necklaces that use every color at least once, apply it to the set of such colorings (which the group still permutes) or combine it with inclusion and exclusion. The average must be an integer; if it is not, a cycle has been miscounted. The listing check runs only when there are at most 4096 colorings.",
 r"この補題が数えるのは、与えられた集合全体の軌道です。たとえばすべての色を少なくとも 1 回使うネックレスを数えるには、そのような塗り方の集合（群はこれも入れ替えます）に補題を当てはめるか、包除原理と組み合わせます。平均は必ず整数になります。整数にならなければ、巡回を数え違えています。列挙による確認は、塗り方が 4096 通り以下のときにだけ行います。",
 'Why is the number of necklaces of prime length p in k colors equal to (k^p - k)/p + k?','素数の長さ p で k 色のネックレスの数が (k^p - k)/p + k になるのはなぜですか？',
 r"Every rotation other than the identity moves the \(p\) beads in a single cycle, so it fixes only the \(k\) one-color necklaces. Burnside gives \(\frac1p\bigl(k^p+(p-1)k\bigr)=\frac{k^p-k}{p}+k\): the one-color necklaces are orbits of size 1, and the other \(k^p-k\) colorings fall into orbits of size exactly \(p\).",
 r"恒等変換以外の回転は \(p\) 個のビーズを一つの巡回で動かすので、固定するのは 1 色だけの \(k\) 通りのネックレスだけです。バーンサイドの補題から \(\frac1p\bigl(k^p+(p-1)k\bigr)=\frac{k^p-k}{p}+k\) となります。1 色のネックレスは大きさ 1 の軌道で、残りの \(k^p-k\) 通りの塗り方はちょうど大きさ \(p\) の軌道に分かれます。",
 [c('mode','Symmetry group','対称性の群',0,2,1,1,[[r'Necklace \(C_n\)',r'ネックレス \(C_n\)'],[r'Bracelet \(D_n\)',r'ブレスレット \(D_n\)'],[r'Die faces \(O\)',r'サイコロの面 \(O\)']]),p('n',r'Number of beads \(n\)',r'ビーズの数 \(n\)',3,12,1,6),p('k',r'Number of colors \(k\)',r'色の数 \(k\)',2,4,1,2)]),
L('ga-sylow','3. The class equation and the Sylow subgroups','3. 類等式とシロー部分群',
 r"""A group acts on itself by conjugation, \(x\mapsto gxg^{-1}\). The orbits are the conjugacy classes, the stabilizer of \(x\) is its centralizer \(C_G(x)\), and the elements that are alone in their class make up the center \(Z(G)\).

Try: Pick a group, a prime and an element \(g\), and watch \(g\) permute the Sylow subgroups by conjugation.

Orbit-stabilizer turns this into the class equation \(|G|=|Z(G)|+\sum_i[G:C_G(x_i)]\), one term for each class with more than one element, and each term a divisor of \(|G|\) larger than 1. For a group of order \(p^a\) every such term is a multiple of \(p\), so \(|Z(G)|\) is too, and the center is not trivial.

Sylow's theorems give a partial converse of Lagrange's theorem for prime powers. Write \(|G|=p^am\) with \(p\nmid m\). (I) Subgroups of order \(p^a\), the Sylow \(p\)-subgroups, exist. (II) Any two of them are conjugate, and every \(p\)-subgroup lies inside one. (III) Their number \(n_p\) divides \(m\) and is \(\equiv1\pmod p\). All three come from actions: a \(p\)-group acting on a set whose size is prime to \(p\) must have a fixed point.

The figure puts each element under its conjugacy class and marks which Sylow subgroups contain it. The subgroups that \(g\) leaves in place are those whose normalizer contains \(g\); the action is transitive, so the normalizer \(N_G(P)\) has index \(n_p\).""",
 r"""群は共役 \(x\mapsto gxg^{-1}\) によって自分自身に作用します。軌道は共役類、\(x\) の固定部分群はその中心化群 \(C_G(x)\) で、自分だけで一つの類をなす元の全体が中心 \(Z(G)\) です。

試す：群、素数、元 \(g\) を選んで、\(g\) が共役によってシロー部分群を入れ替える様子を見てください。

軌道・固定部分群定理によって、これは類等式 \(|G|=|Z(G)|+\sum_i[G:C_G(x_i)]\) になります。和は 2 個以上の元をもつ類にわたり、各項は \(|G|\) の 1 より大きい約数です。位数 \(p^a\) の群では、そのような項はすべて \(p\) の倍数なので \(|Z(G)|\) も \(p\) の倍数になり、中心は自明ではありません。

シローの定理は、素数べきについてのラグランジュの定理の部分的な逆です。\(|G|=p^am\)、\(p\nmid m\) と書きます。(I) 位数 \(p^a\) の部分群、つまりシロー \(p\) 部分群が存在します。(II) そのどの二つも共役で、どの \(p\) 部分群もそのどれかに含まれます。(III) その個数 \(n_p\) は \(m\) を割り切り、\(\equiv1\pmod p\) を満たします。三つとも作用から得られます。鍵は、大きさが \(p\) と互いに素な集合に \(p\) 群が作用すると、必ず固定点があることです。

図では、各元を共役類の下に並べ、どのシロー部分群に含まれるかを示しています。\(g\) が動かさない部分群は、正規化群が \(g\) を含むものです。作用は推移的なので、正規化群 \(N_G(P)\) の指数は \(n_p\) です。""",
 [('Class equation','類等式',r"|G|=|Z(G)|+\sum_i[G:C_G(x_i)]"),
  ('Order of the group','群の位数',r"|G|=p^am,\ p\nmid m"),
  ('Number of Sylow subgroups','シロー部分群の個数',r"\begin{aligned}&n_p\mid m\\&n_p\equiv1\ (\mathrm{mod}\ p)\end{aligned}"),
  ('Number as an index','指数としての個数',r"n_p=[G:N_G(P)]")],
 r"\(S_4\) has order \(24=2^3\cdot3\). Its classes are the identity, the 3 double transpositions, the 6 transpositions, the 6 four-cycles and the 8 three-cycles: \(24=1+3+6+6+8\). For \(p=3\), \(n_3\) divides 8 and is \(\equiv1\pmod3\), so \(n_3\in\{1,4\}\); each subgroup of order 3 holds two of the 8 three-cycles, so \(n_3=4\). For \(p=2\), \(n_2\) divides 3 and is odd, so \(n_2\in\{1,3\}\); the Sylow 2-subgroups are three dihedral groups of order 8, one for each way of splitting the four letters into two pairs, so \(n_2=3\), and each is its own normalizer, of order \(24/3=8\).",
 r"\(S_4\) の位数は \(24=2^3\cdot3\) です。共役類は、恒等変換、3 個の二重互換、6 個の互換、6 個の 4 巡回置換、8 個の 3 巡回置換で、\(24=1+3+6+6+8\) です。\(p=3\) では \(n_3\) は 8 を割り切り \(\equiv1\pmod3\) なので \(n_3\in\{1,4\}\) です。位数 3 の部分群はそれぞれ 8 個の 3 巡回置換のうち 2 個を含むので \(n_3=4\) です。\(p=2\) では \(n_2\) は 3 を割り切る奇数なので \(n_2\in\{1,3\}\) です。シロー 2 部分群は位数 8 の三つの二面体群で、4 文字を 2 組に分ける分け方に一つずつ対応するので \(n_2=3\) で、それぞれが自分自身の正規化群（位数 \(24/3=8\)）です。",
 r"Sylow's theorems restrict \(n_p\); they do not determine it. Groups of order 12 have \(n_3=1\) (the two abelian groups, \(D_6\) and \(\mathrm{Dic}_3\)) or \(n_3=4\) (\(A_4\)). The converse of Lagrange's theorem fails for divisors that are not prime powers: \(A_4\) has order 12 and no subgroup of order 6. Here \(D_n\) is the symmetry group of the regular \(n\)-gon, of order \(2n\), and the element names in the readout follow each group's own description (permutations, quaternions, maps \(x\mapsto ax+b\), matrices over \(\mathbb F_3\)).",
 r"シローの定理は \(n_p\) を制限しますが、決定はしません。位数 12 の群には、\(n_3=1\) のもの（二つの可換群、\(D_6\)、\(\mathrm{Dic}_3\)）と \(n_3=4\) のもの（\(A_4\)）があります。素数べきでない約数については、ラグランジュの定理の逆は成り立ちません。\(A_4\) は位数 12 ですが、位数 6 の部分群をもちません。ここで \(D_n\) は正 \(n\) 角形の対称性の群（位数 \(2n\)）で、表示欄の元の名前はそれぞれの群の記述（置換、四元数、写像 \(x\mapsto ax+b\)、\(\mathbb F_3\) 上の行列）に従っています。",
 'Why is every group of order 15 cyclic?','位数 15 の群がすべて巡回群なのはなぜですか？',
 r"\(n_3\) divides 5 and is \(\equiv1\pmod3\), so \(n_3=1\); \(n_5\) divides 3 and is \(\equiv1\pmod5\), so \(n_5=1\). Both Sylow subgroups \(P\cong C_3\) and \(Q\cong C_5\) are normal and meet only in \(e\), so their elements commute and \(G\cong P\times Q\cong C_{15}\).",
 r"\(n_3\) は 5 を割り切り \(\equiv1\pmod3\) なので \(n_3=1\)、\(n_5\) は 3 を割り切り \(\equiv1\pmod5\) なので \(n_5=1\) です。二つのシロー部分群 \(P\cong C_3\) と \(Q\cong C_5\) はどちらも正規で、\(e\) でしか交わらないので、互いの元は可換で、\(G\cong P\times Q\cong C_{15}\) です。",
 [c('grp','Group','群',0,11,1,10,[[r'\(S_3\)',r'\(S_3\)'],[r'\(D_4\)',r'\(D_4\)'],[r'\(Q_8\)',r'\(Q_8\)'],[r'\(D_5\)',r'\(D_5\)'],[r'\(A_4\)',r'\(A_4\)'],[r'\(D_6\)',r'\(D_6\)'],[r'\(\mathrm{Dic}_3\)',r'\(\mathrm{Dic}_3\)'],[r'\(D_8\)',r'\(D_8\)'],[r'\(F_{20}\)',r'\(F_{20}\)'],[r'\(C_7\rtimes C_3\)',r'\(C_7\rtimes C_3\)'],[r'\(S_4\)',r'\(S_4\)'],[r'\(\mathrm{SL}(2,3)\)',r'\(\mathrm{SL}(2,3)\)']]),c('p',r'Prime \(p\)',r'素数 \(p\)',0,1,1,0,[['Smaller prime','小さい素数'],['Larger prime','大きい素数']]),p('g',r'Element \(g\) (column)',r'元 \(g\)（列）',0,23,1,9)])])
