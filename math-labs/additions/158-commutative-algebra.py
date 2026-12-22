

# Addition by hand: commutative algebra (exec'd by build.py). Lab 1 is 3D.
add_expansion('commutative-algebra','Commutative algebra: Noetherian rings and the Nullstellensatz','可換環論：ネーター環と零点定理',r"""Commutative algebra studies commutative rings and their ideals, and it is the algebra underneath algebraic geometry and algebraic number theory. Its central dictionary pairs ideals with geometry. In the polynomial ring \(k[x_1,\dots,x_n]\) an ideal \(I\) has a zero set \(V(I)\), and a set of points has the ideal \(I(V)\) of polynomials vanishing on it.

Adding generators shrinks the zero set, and the ideal of a zero set is always radical: if \(f^m\) vanishes at a point, so does \(f\). Hilbert's Nullstellensatz says that over an algebraically closed field this is the only discrepancy, \(I(V(I))=\sqrt I\), so radical ideals correspond exactly to varieties, prime ideals to irreducible varieties and maximal ideals to points, and \(V(I)\) is empty only when \(1\in I\). Over \(\mathbb R\) it fails: \(x^2+1\) has no real zeros but generates a proper ideal.

Two finiteness theorems make the subject work. A ring is Noetherian when every ascending chain of ideals \(I_1\subseteq I_2\subseteq\cdots\) stabilizes, equivalently when every ideal is finitely generated, and Hilbert's basis theorem says that \(A[x]\) is Noetherian whenever \(A\) is, so every system of polynomial equations, however large, is equivalent to a finite one. Gröbner bases make this effective. Buchberger's algorithm turns any finite set of generators into a basis in which division leaves a unique remainder, which decides ideal membership, eliminates variables and counts solutions, and its termination is the Noetherian property of monomial ideals.

Grothendieck's spectrum extends the dictionary to every ring: \(\operatorname{Spec}A\) is the set of prime ideals of \(A\), with closed points for the maximal ideals and a generic point for each irreducible component. \(\operatorname{Spec}\mathbb Z\) is a line with one point for each prime number and a generic point \((0)\), and a ring such as \(\mathbb Z[i]\) lies over it, the primes above \(p\) read off from the factors of a polynomial modulo \(p\). Localization at a prime \(\mathfrak p\) keeps only what happens near \(\mathfrak p\); it is the algebraic form of looking at a neighborhood.

The experiments cut a sphere by a cylinder and a plane and watch the zero set shrink and then leave the real numbers, run Buchberger's algorithm on the exponent diagram beside a ring in which ascending chains never stop, and draw the spectrum of \(\mathbb Z[i]\) and its relatives over \(\operatorname{Spec}\mathbb Z\).""",r"""可換環論は可換環とそのイデアルを調べる分野で、代数幾何学と代数的整数論の土台にある代数です。その中心にあるのは、イデアルと幾何を対応させる辞書です。多項式環 \(k[x_1,\dots,x_n]\) のイデアル \(I\) には零点集合 \(V(I)\) があり、点の集合には、その上で消える多項式のイデアル \(I(V)\) があります。

生成元を加えると零点集合は小さくなり、零点集合のイデアルは常に根基イデアルです。ある点で \(f^m\) が消えれば \(f\) も消えるからです。ヒルベルトの零点定理は、代数閉体上ではずれはこれだけであることを述べます。\(I(V(I))=\sqrt I\) なので、根基イデアルは多様体に、素イデアルは既約多様体に、極大イデアルは点にちょうど対応し、\(V(I)\) が空になるのは \(1\in I\) のときだけです。\(\mathbb R\) 上ではこれは成り立ちません。\(x^2+1\) は実の零点をもちませんが、真のイデアルを生成します。

この分野を支えるのは 2 つの有限性定理です。イデアルの増大列 \(I_1\subseteq I_2\subseteq\cdots\) がどれも安定するとき、つまりすべてのイデアルが有限生成であるとき、環はネーター環であるといいます。ヒルベルトの基底定理は、\(A\) がネーター環なら \(A[x]\) もネーター環であることを述べるので、多項式の連立方程式はどれほど大きくても有限個の方程式と同値です。これを実際に計算できるものにするのがグレブナー基底です。ブッフベルガーのアルゴリズムは、有限個の生成元から、割り算の余りがただ一つに決まる基底を作ります。この基底によってイデアルの所属判定、変数の消去、解の個数の計算ができ、アルゴリズムが停止するのは単項式イデアルのネーター性によります。

グロタンディークのスペクトルは、この辞書をあらゆる環に広げます。\(\operatorname{Spec}A\) は \(A\) の素イデアル全体で、極大イデアルが閉点、既約成分ごとに生成点があります。\(\operatorname{Spec}\mathbb Z\) は素数ごとに 1 点と生成点 \((0)\) をもつ直線で、\(\mathbb Z[i]\) のような環はその上にあり、\(p\) の上の素イデアルは多項式を \(p\) を法として因数分解すると読み取れます。素イデアル \(\mathfrak p\) での局所化は、\(\mathfrak p\) の近くで起こることだけを残す操作で、近傍を見ることの代数的な形です。

ここでの実験では、球面を円柱と平面で切って零点集合が小さくなり、やがて実数から出ていく様子を見ます。また、指数の図の上でブッフベルガーのアルゴリズムを実行し、その横で増大列が決して止まらない環を示し、\(\mathbb Z[i]\) とその仲間のスペクトルを \(\operatorname{Spec}\mathbb Z\) の上に描きます。""",'foundations','Rings, ideals and quotient rings; modules over a ring; polynomials in several variables; fields and the integers modulo p','環・イデアル・剰余環、環上の加群、多変数多項式、体と p を法とする整数','MIT OpenCourseWare · 18.705 Commutative Algebra (Fall 2008)','https://ocw.mit.edu/courses/18-705-commutative-algebra-fall-2008/',[
L('ca-ideal-variety','1. Ideals and zero sets: the Nullstellensatz','1. イデアルと零点集合：零点定理',
 r"""Start with the sphere \(f=x^2+y^2+z^2-4\) in \(\mathbb R[x,y,z]\). Adding the cylinder \(g=(x-a)^2+y^2-a^2\) and then the plane \(h=z-c\) gives the chain of ideals \((f)\subset(f,g)\subset(f,g,h)\), and the zero sets go the other way: a surface, a curve, finitely many points.

Try: Move the plane \(z=c\) and watch the two roots in the complex \(y\)-plane meet on the real axis and leave it.

The algebra sees more than the real picture. Since \(f-g=2ax+z^2-4\), on the curve \(x=(4-z^2)/2a\), and the lex Gröbner basis of \((f,g,h)\) is \(x-x_0,\ y^2-Y,\ z-c\) with \(x_0=(4-c^2)/2a\) and \(Y=x_0(2a-x_0)\).

So the quotient \(\mathbb R[x,y,z]/I\) has dimension 2 for every height \(c\). When \(Y>0\) there are two real points and \(I\) is radical. When \(Y=0\) there is one point counted twice: \(I\) contains \(y^2\) but not \(y\), so it is not radical, and \(\sqrt I\) is the maximal ideal of the point. When \(Y<0\) there are no real points at all, and yet \(1\notin I\), because the two zeros are complex conjugates.

This is the Nullstellensatz at work: over \(\mathbb C\) every proper ideal has a zero, and \(\sqrt I\) is exactly the ideal of the polynomials vanishing on \(V(I)\). Over \(\mathbb R\) both statements fail, and the complex \(y\)-plane shows why: as the plane moves, the two roots meet on the real axis and leave it.

With \(a=1\) the curve is Viviani's figure-eight, where sphere and cylinder are tangent at \((2,0,0)\) and the curve has a node; for \(a<1\) it falls apart into two loops, and between them the plane meets the curve only over \(\mathbb C\). The middle panel is elimination: \(4a^2y^2-(4-z^2)(z^2+4a^2-4)\) generates \((f,g)\cap\mathbb R[y,z]\), the equation of the projection of the space curve to the \((y,z)\)-plane.""",
 r"""\(\mathbb R[x,y,z]\) の球面 \(f=x^2+y^2+z^2-4\) から始めます。円柱 \(g=(x-a)^2+y^2-a^2\)、次に平面 \(h=z-c\) を加えると、イデアルの列 \((f)\subset(f,g)\subset(f,g,h)\) ができ、零点集合は逆向きに、曲面、曲線、有限個の点と小さくなります。

試す：平面 \(z=c\) を動かして、複素 \(y\) 平面の 2 つの根が実軸上で出会い、離れていく様子を見てください。

代数は実数の絵よりも多くを見ています。\(f-g=2ax+z^2-4\) なので曲線上では \(x=(4-z^2)/2a\) であり、\((f,g,h)\) の辞書式グレブナー基底は \(x-x_0,\ y^2-Y,\ z-c\) です。ここで \(x_0=(4-c^2)/2a\)、\(Y=x_0(2a-x_0)\) です。

したがって商環 \(\mathbb R[x,y,z]/I\) の次元は、どの高さ \(c\) でも 2 です。\(Y>0\) のときは実の点が 2 つあり、\(I\) は根基イデアルです。\(Y=0\) のときは 1 点が 2 重に数えられます。\(I\) は \(y^2\) を含みますが \(y\) は含まないので根基イデアルではなく、\(\sqrt I\) はその点の極大イデアルです。\(Y<0\) のときは実の点はまったくありませんが、2 つの零点が複素共役なので \(1\notin I\) です。

ここで零点定理が働いています。\(\mathbb C\) 上ではどの真のイデアルも零点をもち、\(\sqrt I\) はちょうど \(V(I)\) 上で消える多項式のイデアルです。\(\mathbb R\) 上ではどちらの主張も成り立たず、複素 \(y\) 平面がその理由を示します。平面を動かすと、2 つの根が実軸上で出会い、実軸から離れていきます。

\(a=1\) のとき曲線はヴィヴィアーニの 8 の字で、球面と円柱は \((2,0,0)\) で接し、曲線には結節点があります。\(a<1\) では曲線は 2 つの閉曲線に分かれ、その間の高さでは平面は \(\mathbb C\) 上でしか曲線と交わりません。中央の図は消去です。\(4a^2y^2-(4-z^2)(z^2+4a^2-4)\) は \((f,g)\cap\mathbb R[y,z]\) を生成し、空間曲線を \((y,z)\) 平面へ射影したものの方程式になっています。""",
 [('More equations, fewer zeros','方程式が増えると零点は減る',r"I_1\subseteq I_2\Rightarrow V(I_1)\supseteq V(I_2)"),
  ('Nullstellensatz','零点定理',r"I(V(I))=\sqrt I\ \ (k=\bar k)"),
  ('Gröbner basis','グレブナー基底',r"\begin{aligned}&(f,g,h)=\big(x-x_0,\ y^2-Y,\ z-c\big)\\&\ x_0=\tfrac{4-c^2}{2a},\ Y=x_0(2a-x_0)\end{aligned}")],
 r"With \(a=1\) and \(c=1.2\): \(x_0=(4-1.44)/2=1.28\) and \(Y=1.28\cdot0.72=0.9216\), so \(V(f,g,h)=\{(1.28,\pm0.96,1.2)\}\). At \(c=0\): \(x_0=2\), \(Y=0\), \(I=(x-2,\,y^2,\,z)\) and \(\sqrt I=(x-2,\,y,\,z)\), the node. At \(c=2.4\): \(x_0=-0.88\), \(Y=-0.88\cdot2.88=-2.5344\), and the two zeros have \(y=\pm1.592\,i\).",
 r"\(a=1\)、\(c=1.2\) とすると、\(x_0=(4-1.44)/2=1.28\)、\(Y=1.28\cdot0.72=0.9216\) なので、\(V(f,g,h)=\{(1.28,\pm0.96,1.2)\}\) です。\(c=0\) では \(x_0=2\)、\(Y=0\) で、\(I=(x-2,\,y^2,\,z)\)、\(\sqrt I=(x-2,\,y,\,z)\) となり、これが結節点です。\(c=2.4\) では \(x_0=-0.88\)、\(Y=-0.88\cdot2.88=-2.5344\) で、2 つの零点は \(y=\pm1.592\,i\) です。",
 r"The Nullstellensatz is a theorem about algebraically closed fields. Over \(\mathbb R\) a proper ideal can have no zeros, and the ideal of a real zero set is described instead by the real Nullstellensatz, in terms of sums of squares. Counting the dimension as 3 minus the number of equations is right when the equations meet transversally, as here away from the special heights; in general one more equation can cut out nothing or leave the dimension unchanged. The 3D view draws only real points.",
 r"零点定理は代数閉体についての定理です。\(\mathbb R\) 上では真のイデアルが零点をもたないことがあり、実零点集合のイデアルは、平方和を使う実零点定理で記述されます。次元を「3 から方程式の数を引いたもの」と数えてよいのは、ここで特別な高さを除いた場合のように、方程式が横断的に交わるときです。一般には、方程式を 1 つ加えると何も残らないことも、次元が変わらないこともあります。3D の図には実の点だけを描いています。",
 r"Why is the ideal \((x^2,\,y-1)\) in \(\mathbb C[x,y]\) not radical, and what is its radical?",r"\(\mathbb C[x,y]\) のイデアル \((x^2,\,y-1)\) が根基イデアルでないのはなぜですか。その根基は何ですか？",
 r"It contains \(x^2\) but not \(x\). Its zero set is the single point \((0,1)\), so by the Nullstellensatz \(\sqrt I=I(V(I))=(x,\,y-1)\), the maximal ideal of that point. The quotient \(\mathbb C[x,y]/I\) has dimension 2: the point counted twice.",
 r"\(x^2\) を含みますが \(x\) は含まないからです。零点集合はただ 1 点 \((0,1)\) なので、零点定理により \(\sqrt I=I(V(I))=(x,\,y-1)\) で、これはその点の極大イデアルです。商環 \(\mathbb C[x,y]/I\) の次元は 2 で、点を 2 重に数えています。",
 [c('gens','Generators','生成元',0,2,1,2,[[r'\((f)\)',r'\((f)\)'],[r'\((f,g)\)',r'\((f,g)\)'],[r'\((f,g,h)\)',r'\((f,g,h)\)']]),p('a',r'Cylinder radius \(a\)',r'円柱の半径 \(a\)',0.4,1.6,0.01,1),p('c',r'Plane height \(c\)',r'平面の高さ \(c\)',-2.6,2.6,0.01,1.2)]),
L('ca-buchberger','2. Ascending chains: Buchberger, Dickson and a ring that never stops','2. 増大列：ブッフベルガー、ディクソン、止まらない環',
 r"""Every ideal of \(k[x,y]\) is finitely generated, but a list of generators can hide the ideal's structure: \((x^3-2xy,\ x^2y-2y^2+x)\) contains \(x^2\), which neither generator shows. A monomial order (lex, or graded reverse lex) picks a leading term \(\mathrm{LT}(f)\) of each polynomial, and a Gröbner basis \(G\) of \(I\) is one whose leading terms generate the leading terms of all of \(I\): \(\langle\mathrm{LT}(G)\rangle=\langle\mathrm{LT}(I)\rangle\).

Try: Run the algorithm on the exponent diagram, then choose the last ideal and watch the chain that never stops.

Then division by \(G\) leaves a unique remainder, \(f\in I\) exactly when that remainder is 0, and the monomials outside \(\langle\mathrm{LT}(I)\rangle\), the standard monomials, form a basis of \(k[x,y]/I\). Buchberger's algorithm builds \(G\). For each pair \(g_i,g_j\) it forms the S-polynomial, which cancels their leading terms, divides it by the current basis, and adds any nonzero remainder to the basis. Buchberger's criterion: once every S-polynomial reduces to 0, the basis is a Gröbner basis.

Each new remainder has its leading term outside \(\langle\mathrm{LT}(G)\rangle\), so the monomial ideals grow strictly, and by Dickson's lemma every ascending chain of monomial ideals stops: the algorithm terminates. That is the Noetherian property doing real work, and it is the same argument that proves Hilbert's basis theorem.

In the exponent diagram the leading-term ideal is a staircase. When it leaves finitely many cells, their number is \(\dim_kk[x,y]/I\), the number of common zeros over \(\bar k\) counted with multiplicity. Lex order eliminates: its basis contains a generator of \(I\cap k[y]\), a polynomial in \(y\) alone.

Not every ring is Noetherian. In \(R=k[x,xy,xy^2,\dots]\), spanned by 1 and the monomials divisible by \(x\), the ideals \((x,xy,\dots,xy^n)\) form a chain that never stops, because \(xy^{n+1}\) is never an \(R\)-multiple of the earlier generators. The last choice of ideal shows it.""",
 r"""\(k[x,y]\) のイデアルはどれも有限生成ですが、生成元を並べただけではイデアルの構造が隠れていることがあります。\((x^3-2xy,\ x^2y-2y^2+x)\) は \(x^2\) を含みますが、どちらの生成元を見てもそれはわかりません。単項式順序（辞書式、または次数付き逆辞書式）は各多項式の先頭項 \(\mathrm{LT}(f)\) を選び、\(I\) のグレブナー基底 \(G\) とは、その先頭項が \(I\) 全体の先頭項を生成する基底、つまり \(\langle\mathrm{LT}(G)\rangle=\langle\mathrm{LT}(I)\rangle\) となる基底です。

試す：指数の図の上でアルゴリズムを実行してから、最後のイデアルを選び、決して止まらない鎖を見てください。

このとき \(G\) による割り算の余りはただ一つに決まり、\(f\in I\) となるのは余りが 0 のときちょうどで、\(\langle\mathrm{LT}(I)\rangle\) の外にある単項式、つまり標準単項式が \(k[x,y]/I\) の基底になります。\(G\) を作るのがブッフベルガーのアルゴリズムです。各組 \(g_i,g_j\) について、先頭項を打ち消す S 多項式を作り、それを現在の基底で割り、余りが 0 でなければ基底に加えます。ブッフベルガーの判定法：すべての S 多項式が 0 に簡約されれば、その基底はグレブナー基底です。

新しい余りの先頭項は \(\langle\mathrm{LT}(G)\rangle\) の外にあるので単項式イデアルは真に大きくなり、ディクソンの補題により単項式イデアルの増大列はどれも止まります。したがってアルゴリズムは停止します。これはネーター性が実際に働いている場面で、ヒルベルトの基底定理を証明するのと同じ議論です。

指数の図では先頭項のイデアルは階段の形をしています。階段が有限個のマスしか残さないとき、その個数は \(\dim_kk[x,y]/I\) で、\(\bar k\) 上の共通零点を重複度込めて数えた個数です。辞書式順序は消去を行い、その基底には \(I\cap k[y]\) の生成元、つまり \(y\) だけの多項式が含まれます。

すべての環がネーター環なわけではありません。1 と \(x\) で割り切れる単項式で張られる \(R=k[x,xy,xy^2,\dots]\) では、イデアル \((x,xy,\dots,xy^n)\) が決して止まらない鎖をなします。\(xy^{n+1}\) は、それ以前の生成元の \(R\) 倍の和には決してならないからです。イデアルの最後の選択肢がこれを示します。""",
 [('S-polynomial','S 多項式',r"\begin{aligned}&S(f,g)=\frac{x^\gamma}{\mathrm{LT}(f)}f-\frac{x^\gamma}{\mathrm{LT}(g)}g\\&\ x^\gamma=\operatorname{lcm}(\mathrm{LM}f,\mathrm{LM}g)\end{aligned}"),
  ("Buchberger's criterion",'ブッフベルガーの判定法',r"\begin{aligned}&G\ \text{Gröbner}\\&\quad\iff \overline{S(g_i,g_j)}^{\,G}=0\ \ \forall i,j\end{aligned}"),
  ('Counting standard monomials','標準単項式の個数',r"\begin{aligned}&\dim_kk[x,y]/I\\&\quad=\#\{x^\alpha\notin\langle\mathrm{LT}(I)\rangle\}\end{aligned}")],
 r"In grevlex, with \(f_1=x^3-2xy\) and \(f_2=x^2y-2y^2+x\): \(S(f_1,f_2)=yf_1-xf_2=-x^2\), a new element. Then \(S(f_1,-x^2)\) gives \(-2xy\) and \(S(f_2,-x^2)\) gives \(-2y^2+x\), and every further S-polynomial reduces to 0. The reduced basis is \(\{x^2,\ xy,\ y^2-\tfrac12x\}\), the standard monomials are \(1,x,y\), and \(V(I)\) is the origin with multiplicity 3.",
 r"grevlex で \(f_1=x^3-2xy\)、\(f_2=x^2y-2y^2+x\) とすると、\(S(f_1,f_2)=yf_1-xf_2=-x^2\) が新しい元になります。続いて \(S(f_1,-x^2)\) から \(-2xy\) が、\(S(f_2,-x^2)\) から \(-2y^2+x\) が得られ、それ以降の S 多項式はすべて 0 に簡約されます。被約基底は \(\{x^2,\ xy,\ y^2-\tfrac12x\}\) で、標準単項式は \(1,x,y\) であり、\(V(I)\) は重複度 3 の原点です。",
 r"A Gröbner basis depends on the monomial order: lex and grevlex give different bases and different staircases, although the number of standard monomials is the same, and lex bases are often much larger. The staircase counts points only when it is finite, which happens exactly when \(V(I)\) over \(\bar k\) is finite. The chain in \(k[x,xy,xy^2,\dots]\) does not contradict Hilbert's basis theorem, because that ring is not finitely generated as a \(k\)-algebra.",
 r"グレブナー基底は単項式順序によって変わります。辞書式と grevlex では基底も階段も異なりますが、標準単項式の個数は同じで、辞書式の基底はしばしばずっと大きくなります。階段で点を数えられるのは階段が有限のときだけで、それは \(\bar k\) 上の \(V(I)\) が有限のときちょうどです。\(k[x,xy,xy^2,\dots]\) の鎖はヒルベルトの基底定理と矛盾しません。この環は \(k\) 代数として有限生成ではないからです。",
 r"Is \(\{x^2+y^2-1,\ x^2+4y^2-1\}\) a Gröbner basis in lex order?",r"\(\{x^2+y^2-1,\ x^2+4y^2-1\}\) は辞書式順序でグレブナー基底ですか？",
 r"No. Their S-polynomial is \(-3y^2\), whose leading term \(y^2\) is not divisible by \(x^2\). Adding it and reducing gives the reduced basis \(\{x^2-1,\ y^2\}\), with four standard monomials \(1,x,y,xy\) but only two points \((\pm1,0)\): each counts twice.",
 r"いいえ。S 多項式は \(-3y^2\) で、その先頭項 \(y^2\) は \(x^2\) で割り切れません。これを加えて簡約すると被約基底 \(\{x^2-1,\ y^2\}\) が得られ、標準単項式は \(1,x,y,xy\) の 4 つですが、点は \((\pm1,0)\) の 2 つだけで、それぞれ 2 重に数えられます。",
 [c('ideal','Ideal','イデアル',0,4,1,0,[[r'\((x^3-2xy,\ x^2y-2y^2+x)\)',r'\((x^3-2xy,\ x^2y-2y^2+x)\)'],[r'\((x^2+y^2-4,\ xy-1)\)',r'\((x^2+y^2-4,\ xy-1)\)'],[r'\((x^2+y^2-1,\ x^2+4y^2-1)\)',r'\((x^2+y^2-1,\ x^2+4y^2-1)\)'],[r'\((x^2+y^2+1,\ xy-1)\)',r'\((x^2+y^2+1,\ xy-1)\)'],[r'Chains in \(k[x,xy,xy^2,\dots]\)',r'\(k[x,xy,xy^2,\dots]\) の鎖']]),c('order','Monomial order','単項式順序',0,1,1,1,[[r'lex \(x>y\)',r'辞書式 \(x>y\)'],['grevlex','grevlex']])]),
L('ca-spec','3. Spec of a ring over Spec Z, and localization','3. Spec Z の上の環のスペクトルと局所化',
 r"""The spectrum \(\operatorname{Spec}A\) of a ring is the set of its prime ideals. For \(\mathbb Z\) these are \((p)\) for each prime number, the closed points, and \((0)\), a generic point whose closure is everything, so \(\operatorname{Spec}\mathbb Z\) is drawn as a line.

Try: Compare the fibers of \(\mathbb Z[i]\) over \(2\), \(3\) and \(5\): one fat point, one point, two points.

A ring homomorphism \(\mathbb Z\to A\) gives a map \(\operatorname{Spec}A\to\operatorname{Spec}\mathbb Z\) sending \(\mathfrak q\) to \(\mathfrak q\cap\mathbb Z\). For \(A=\mathbb Z[x]/(f)\) with \(f\) monic and irreducible, the fiber over \(p\) is \(\operatorname{Spec}(A/pA)=\operatorname{Spec}\mathbb F_p[x]/(\bar f)\). The primes above \(p\) are therefore \((p,g_i(\alpha))\) for the distinct irreducible factors in \(\bar f=\prod g_i^{e_i}\), with residue fields \(\mathbb F_{p^{f_i}}\), \(f_i=\deg g_i\), and \(\sum e_if_i=\deg f\). This is the Dedekind and Kummer theorem, and for \(\mathbb Z[i]\) it turns Fermat's theorem on sums of two squares into a picture.

\(x^2+1\) splits modulo \(p\) exactly when \(p\equiv1\pmod4\), and then \(p=(a+bi)(a-bi)=a^2+b^2\): two points. For \(p\equiv3\pmod4\) the fiber is one point with residue field \(\mathbb F_{p^2}\). Over \(2\) the factor \((x+1)^2\) is repeated, so \(2\) ramifies, a single fat point. Ramification happens exactly at the primes dividing the discriminant.

Chebotarev's density theorem predicts how often each pattern occurs: half of all primes split in a quadratic ring, while for \(x^3-2\), whose splitting field has Galois group \(S_3\), the patterns 1+1+1, 1+2 and 3 occur for \(\tfrac16\), \(\tfrac12\) and \(\tfrac13\) of the primes.

Localization zooms in. \(\mathbb Z_{(p)}=\{a/b:\ p\nmid b\}\) inverts every integer prime to \(p\), and its spectrum has only the generic point and \((p)\). Correspondingly \(A_{(p)}=A\otimes\mathbb Z_{(p)}\) keeps the generic point of \(\operatorname{Spec}A\) and the fiber over \(p\): a neighborhood of one column of the picture, the place where local questions such as whether \(p\) ramifies are decided. These rings are the setting of algebraic number theory.""",
 r"""環のスペクトル \(\operatorname{Spec}A\) は、その素イデアル全体の集合です。\(\mathbb Z\) では、素数ごとの \((p)\) が閉点で、\((0)\) は閉包が全体になる生成点なので、\(\operatorname{Spec}\mathbb Z\) は直線として描かれます。

試す：\(\mathbb Z[i]\) の \(2\)、\(3\)、\(5\) の上のファイバーを比べてください。太った 1 点、1 点、2 点です。

環準同型 \(\mathbb Z\to A\) は、\(\mathfrak q\) を \(\mathfrak q\cap\mathbb Z\) へ送る写像 \(\operatorname{Spec}A\to\operatorname{Spec}\mathbb Z\) を与えます。\(f\) がモニックで既約なとき、\(A=\mathbb Z[x]/(f)\) の \(p\) 上のファイバーは \(\operatorname{Spec}(A/pA)=\operatorname{Spec}\mathbb F_p[x]/(\bar f)\) です。したがって \(p\) の上の素イデアルは、\(\bar f=\prod g_i^{e_i}\) の相異なる既約因子ごとの \((p,g_i(\alpha))\) で、剰余体は \(\mathbb F_{p^{f_i}}\)（\(f_i=\deg g_i\)）、そして \(\sum e_if_i=\deg f\) です。これがデデキントとクンマーの定理で、\(\mathbb Z[i]\) ではフェルマーの二平方定理を絵にしたものになります。

\(x^2+1\) が \(p\) を法として分解するのは \(p\equiv1\pmod4\) のときちょうどで、そのとき \(p=(a+bi)(a-bi)=a^2+b^2\) となり、点は 2 つです。\(p\equiv3\pmod4\) ではファイバーは剰余体 \(\mathbb F_{p^2}\) をもつ 1 点です。\(2\) の上では因子 \((x+1)^2\) が重複するので \(2\) は分岐し、太った 1 点になります。分岐が起こるのは、判別式を割る素数のところちょうどです。

各パターンがどれくらいの頻度で現れるかはチェボタレフの密度定理が予言します。2 次の環では素数の半分が分解し、分解体のガロア群が \(S_3\) である \(x^3-2\) では、1+1+1、1+2、3 のパターンがそれぞれ素数の \(\tfrac16\)、\(\tfrac12\)、\(\tfrac13\) で現れます。

局所化は拡大して見る操作です。\(\mathbb Z_{(p)}=\{a/b:\ p\nmid b\}\) は \(p\) と互いに素な整数をすべて逆元にし、そのスペクトルには生成点と \((p)\) しかありません。これに対応して \(A_{(p)}=A\otimes\mathbb Z_{(p)}\) には、\(\operatorname{Spec}A\) の生成点と \(p\) 上のファイバーだけが残ります。図の 1 列の近傍であり、\(p\) が分岐するかどうかのような局所的な問題が決まる場所です。これらの環が代数的整数論の舞台です。""",
 [('Spectrum','スペクトル',r"\operatorname{Spec}A=\{\mathfrak p\subset A\ \text{prime}\}"),
  ('Fiber over p','p 上のファイバー',r"\begin{aligned}&\mathbb Z[x]/(f)\otimes\mathbb F_p\\&\quad\cong\mathbb F_p[x]/\big(\textstyle\prod_i g_i^{e_i}\big)\end{aligned}"),
  ('Sum of the degrees','次数の和',r"\sum_i e_if_i=\deg f"),
  ('Localization','局所化',r"\mathbb Z_{(p)}=\{a/b:\ p\nmid b\}")],
 r"In \(\mathbb Z[i]\): \(x^2+1\equiv(x+2)(x+3)\pmod5\), so \(5=(2+i)(2-i)\) with primes \((5,i+2)\) and \((5,i+3)\); \(x^2+1\) is irreducible modulo 7, so \((7)\) is prime with residue field \(\mathbb F_{49}\); and \(x^2+1\equiv(x+1)^2\pmod2\), so \((2)=(1+i)^2\). In \(\mathbb Z[\sqrt[3]2]\): \(x^3-2\equiv(x+2)(x^2+3x+4)\pmod5\), one prime with residue field \(\mathbb F_5\) and one with \(\mathbb F_{25}\).",
 r"\(\mathbb Z[i]\) では、\(x^2+1\equiv(x+2)(x+3)\pmod5\) なので \(5=(2+i)(2-i)\) で、素イデアルは \((5,i+2)\) と \((5,i+3)\) です。\(x^2+1\) は 7 を法として既約なので \((7)\) は素イデアルで、剰余体は \(\mathbb F_{49}\) です。\(x^2+1\equiv(x+1)^2\pmod2\) なので \((2)=(1+i)^2\) です。\(\mathbb Z[\sqrt[3]2]\) では \(x^3-2\equiv(x+2)(x^2+3x+4)\pmod5\) で、剰余体 \(\mathbb F_5\) の素イデアルと \(\mathbb F_{25}\) の素イデアルが 1 つずつあります。",
 r"The picture is schematic: the primes are evenly spaced, not to scale, the vertical position inside a fiber carries no meaning, and the generic points are drawn as bands because every nonempty open set contains them. For the five rings shown \(\mathbb Z[x]/(f)\) is the full ring of integers, but not in general: \(\mathbb Z[\sqrt{-3}]\) is singular at 2, and the factorization of \(x^2+3\) modulo \(p\) then describes that ring, not the ring of integers \(\mathbb Z[\omega]\). In \(\mathbb Z[\sqrt{-5}]\) the primes over 2 and 3 are not principal, which is where unique factorization of elements breaks down.",
 r"図は模式図です。素数は等間隔で縮尺は正確でなく、ファイバー内の縦の位置には意味がなく、生成点は空でない開集合すべてに含まれるので帯として描いています。ここに示した 5 つの環では \(\mathbb Z[x]/(f)\) は整数環全体ですが、一般にはそうとは限りません。\(\mathbb Z[\sqrt{-3}]\) は 2 で特異で、そのとき \(x^2+3\) の \(p\) を法とする因数分解が記述するのはこの環であり、整数環 \(\mathbb Z[\omega]\) ではありません。\(\mathbb Z[\sqrt{-5}]\) では 2 と 3 の上の素イデアルは単項イデアルでなく、元の素因数分解の一意性が崩れるのはここです。",
 r"Over which primes does \(\operatorname{Spec}\mathbb Z[\omega]\), with \(\omega^2+\omega+1=0\), have two points?",r"\(\omega^2+\omega+1=0\) とするとき、\(\operatorname{Spec}\mathbb Z[\omega]\) が 2 点をもつのはどの素数の上ですか？",
 r"Exactly over the primes \(p\equiv1\pmod3\): then \(\mathbb F_p^\times\) has an element of order 3, which is a root of \(x^2+x+1\). Over 3 the prime ramifies, \(x^2+x+1\equiv(x-1)^2\pmod3\), and for \(p\equiv2\pmod3\) it is inert.",
 r"\(p\equiv1\pmod3\) を満たす素数の上ちょうどです。そのとき \(\mathbb F_p^\times\) には位数 3 の元があり、それが \(x^2+x+1\) の根になります。3 の上では \(x^2+x+1\equiv(x-1)^2\pmod3\) なので分岐し、\(p\equiv2\pmod3\) では惰性です。",
 [c('ring','Ring','環',0,4,1,0,[[r'\(\mathbb Z[i]\)',r'\(\mathbb Z[i]\)'],[r'\(\mathbb Z[\omega]\)',r'\(\mathbb Z[\omega]\)'],[r'\(\mathbb Z[\sqrt2]\)',r'\(\mathbb Z[\sqrt2]\)'],[r'\(\mathbb Z[\sqrt{-5}]\)',r'\(\mathbb Z[\sqrt{-5}]\)'],[r'\(\mathbb Z[\sqrt[3]2]\)',r'\(\mathbb Z[\sqrt[3]2]\)']]),p('p',r'Prime \(p\)',r'素数 \(p\)',2,97,1,5)])])
