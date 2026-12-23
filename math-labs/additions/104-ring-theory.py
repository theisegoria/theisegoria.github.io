# Addition by hand: ring theory (exec'd by build.py). Lab 2 is 3D.
add_expansion('ring-theory','Rings and ideals: arithmetic beyond the integers','環とイデアル：整数を超える算術',r"""A ring is a set with an addition and a multiplication that behave like those of the integers: addition makes an abelian group, multiplication is associative and distributes over addition, and there is a \(1\). The integers \(\mathbb Z\), the residues \(\mathbb Z/n\), polynomials \(k[x]\) and the Gaussian integers \(\mathbb Z[i]=\{a+bi: a,b\in\mathbb Z\}\) are rings, and so is \(\mathbb Z[\sqrt{-5}]=\{x+y\sqrt{-5}\}\), the example that started the subject.

In a ring two notions that coincide in \(\mathbb Z\) come apart. An element \(p\) is irreducible if it is not a unit and every factorization \(p=ab\) has \(a\) or \(b\) a unit; it is prime if \(p\mid ab\) always forces \(p\mid a\) or \(p\mid b\). Unique factorization into irreducibles holds exactly when every irreducible is prime, and in \(\mathbb Z[\sqrt{-5}]\) it does not: \(6=2\cdot3=(1+\sqrt{-5})(1-\sqrt{-5})\) are two factorizations into irreducibles, and \(2\) divides the product \((1+\sqrt{-5})(1-\sqrt{-5})\) without dividing either factor.

Kummer and Dedekind repaired arithmetic by passing from numbers to ideals. An ideal \(I\subset R\) is an additive subgroup closed under multiplication by every element of \(R\); the multiples \((a)=aR\) of one element form a principal ideal, and the quotient \(R/I\) is again a ring, the ring of residues mod \(I\). An ideal \(P\) is prime when \(R/P\) has no zero divisors and maximal when \(R/P\) is a field. In \(\mathbb Z[i]\) and \(\mathbb Z[\sqrt{-5}]\) an ideal is a sublattice of the plane, and its index \([R:I]\), the number of residue classes, is the ratio of the areas of the two fundamental cells: this is the norm \(N(I)\), and for a principal ideal it is the norm \(N(a)=a\bar a\) of the generator.

Dedekind's theorem says that in the ring of integers of a number field every non-zero ideal is a product of prime ideals in exactly one way; numbers fail to factor uniquely only because some of those prime ideals are not principal, and the class group, the ideals modulo the principal ones, measures how far. Two further tools run through the subject: the Chinese remainder theorem, \(R/(I\cap J)\cong R/I\times R/J\) whenever \(I+J=R\), which splits a ring of residues into simpler pieces, and the norm, which turns questions about a ring into questions about integers.

The experiments let you see ideals of \(\mathbb Z[i]\) as square sublattices and watch rational primes split, stay prime or ramify; walk the Chinese remainder map around a torus and see why it is an isomorphism exactly when the moduli are coprime; and generate ideals of \(\mathbb Z[\sqrt{-5}]\) by two elements, factor them into prime ideals and watch every one of them land on one of only two shapes.""",r"""環とは、整数と同じようにふるまう加法と乗法をもつ集合です。加法でアーベル群になり、乗法は結合的で加法に対して分配的で、\(1\) があります。整数 \(\mathbb Z\)、剰余 \(\mathbb Z/n\)、多項式 \(k[x]\)、ガウス整数 \(\mathbb Z[i]=\{a+bi: a,b\in\mathbb Z\}\) は環で、この分野の出発点となった例 \(\mathbb Z[\sqrt{-5}]=\{x+y\sqrt{-5}\}\) も環です。

環では、\(\mathbb Z\) では一致していた二つの概念が分かれます。元 \(p\) が既約であるとは、単元でなく、\(p=ab\) と分解すると必ず \(a\) か \(b\) が単元になることです。素元であるとは、\(p\mid ab\) なら必ず \(p\mid a\) または \(p\mid b\) となることです。既約元への一意分解が成り立つのは、ちょうどすべての既約元が素元であるときで、\(\mathbb Z[\sqrt{-5}]\) ではこれが成り立ちません。\(6=2\cdot3=(1+\sqrt{-5})(1-\sqrt{-5})\) は既約元への二つの分解で、\(2\) は積 \((1+\sqrt{-5})(1-\sqrt{-5})\) を割るのに、どちらの因子も割りません。

クンマーとデデキントは、数からイデアルへ移ることで算術を修復しました。イデアル \(I\subset R\) とは、加法について部分群で、\(R\) のどの元を掛けても閉じている集合です。一つの元の倍数全体 \((a)=aR\) は単項イデアルで、商 \(R/I\) はまた環になり、\(I\) を法とする剰余の環です。\(R/P\) が零因子をもたないときイデアル \(P\) は素イデアル、\(R/P\) が体のとき極大イデアルといいます。\(\mathbb Z[i]\) や \(\mathbb Z[\sqrt{-5}]\) ではイデアルは平面の部分格子で、その指数 \([R:I]\)、つまり剰余類の個数は、二つの基本領域の面積の比です。これがノルム \(N(I)\) で、単項イデアルなら生成元のノルム \(N(a)=a\bar a\) に等しくなります。

デデキントの定理によれば、代数体の整数環では 0 でないイデアルはどれも、素イデアルの積にただ一通りに分解します。数の分解が一意でなくなるのは、それらの素イデアルの中に単項でないものがあるからにすぎず、その度合いを測るのが類群、つまりイデアルを単項イデアルで割ったものです。この分野にはさらに二つの道具が通っています。一つは中国剰余定理 \(I+J=R\) なら \(R/(I\cap J)\cong R/I\times R/J\) で、剰余の環をより簡単な部分に分けます。もう一つはノルムで、環についての問いを整数についての問いに変えます。

ここでの実験では、\(\mathbb Z[i]\) のイデアルを正方形の部分格子として見て、有理素数が分解し、素数のまま残り、あるいは分岐する様子を見ます。中国剰余定理の写像をトーラスの上でたどり、法が互いに素なときにちょうど同型になる理由を確かめます。そして \(\mathbb Z[\sqrt{-5}]\) のイデアルを二つの元で生成し、素イデアルに分解し、どのイデアルもたった二つの形のどちらかに行き着く様子を見ます。""",'foundations','Groups and subgroups, modular arithmetic and the Euclidean algorithm, complex numbers, lattices in the plane and determinants','群と部分群、合同算術とユークリッドの互除法、複素数、平面の格子と行列式','MIT OpenCourseWare · 18.785 Number Theory I (A. Sutherland, Fall 2021)','https://ocw.mit.edu/courses/18-785-number-theory-i-fall-2021/',[
L('ring-gaussian','1. Gaussian integers: ideals you can see','1. ガウス整数：目に見えるイデアル',
 r"""The Gaussian integers \(\mathbb Z[i]\) are the points of the square lattice in the complex plane. Multiplying by a fixed \(\alpha=a+bi\) turns the plane by \(\arg\alpha\) and stretches it by \(|\alpha|\), so the principal ideal \((\alpha)=\alpha\,\mathbb Z[i]\) is again a square lattice, spanned by \(\alpha\) and \(i\alpha\).

Try: Drag \(\alpha\) and watch the blue sublattice, the gold square and its orange residues, and the prime factors ringed among the Gaussian primes.

Its fundamental square has area \(|\alpha|^2=a^2+b^2=N(\alpha)\), and since the whole lattice has cells of area \(1\), the index \([\mathbb Z[i]:(\alpha)]\) is \(N(\alpha)\): exactly that many integer points sit in the half-open square, one from each residue class.

The norm is multiplicative, \(N(\beta\gamma)=N(\beta)N(\gamma)\), and division with remainder works because every point of the plane is within distance \(|\alpha|/\sqrt2<|\alpha|\) of a multiple of \(\alpha\). So \(\mathbb Z[i]\) is Euclidean, hence every ideal is principal and factorization into Gaussian primes is unique up to the four units \(\pm1,\pm i\).

Taking norms shows how a rational prime \(p\) behaves: \(2=-i(1+i)^2\) ramifies, a prime \(p\equiv1\pmod 4\) splits as \(p=\pi\bar\pi\) with \(N(\pi)=p\), which is Fermat's theorem that \(p\) is a sum of two squares, and a prime \(p\equiv3\pmod 4\) stays prime, since \(x^2+y^2\) is never \(3\bmod 4\).""",
 r"""ガウス整数 \(\mathbb Z[i]\) は、複素平面の正方格子の点です。決まった \(\alpha=a+bi\) を掛けると、平面は \(\arg\alpha\) だけ回転し \(|\alpha|\) 倍に伸びるので、単項イデアル \((\alpha)=\alpha\,\mathbb Z[i]\) はやはり正方格子で、\(\alpha\) と \(i\alpha\) で張られます。

試す：\(\alpha\) をドラッグして、青い部分格子、金色の正方形とその中のオレンジの剰余、ガウス素数の中で輪に囲まれた素因数を見てください。

その基本正方形の面積は \(|\alpha|^2=a^2+b^2=N(\alpha)\) で、格子全体の基本領域の面積は \(1\) なので、指数 \([\mathbb Z[i]:(\alpha)]\) は \(N(\alpha)\) です。半開の正方形の中にはちょうどその個数の格子点があり、各剰余類から一つずつ選ばれています。

ノルムは乗法的で \(N(\beta\gamma)=N(\beta)N(\gamma)\) が成り立ち、平面のどの点も \(\alpha\) のある倍数から距離 \(|\alpha|/\sqrt2<|\alpha|\) 以内にあるので、余りつきの割り算ができます。したがって \(\mathbb Z[i]\) はユークリッド整域で、すべてのイデアルは単項になり、ガウス素数への分解は四つの単元 \(\pm1,\pm i\) を除いて一意です。

ノルムをとると有理素数 \(p\) のふるまいがわかります。\(2=-i(1+i)^2\) は分岐し、\(p\equiv1\pmod 4\) の素数は \(N(\pi)=p\) となる \(\pi\) で \(p=\pi\bar\pi\) と分解します（\(p\) が二つの平方数の和であるというフェルマーの定理です）。\(p\equiv3\pmod 4\) の素数は素数のまま残ります。\(x^2+y^2\) は 4 で割って 3 余ることがないからです。""",
 [('Norm','ノルム',r"N(a+bi)=a^2+b^2"),
  ('Ideal as a lattice','格子としてのイデアル',r"(\alpha)=\mathbb Z\alpha\oplus\mathbb Z\,i\alpha"),
  ('Number of residues','剰余類の個数',r"[\mathbb Z[i]:(\alpha)]=N(\alpha)"),
  ('Fate of a prime','素数のふるまい',r"\begin{aligned}&2=-i(1+i)^2\\&p\equiv1\ (\mathrm{mod}\ 4)\Rightarrow p=\pi\bar\pi\\&p\equiv3\ (\mathrm{mod}\ 4)\Rightarrow p\ \text{stays prime}\end{aligned}")],
 r"Take \(\alpha=3+i\), so \(N(\alpha)=9+1=10=2\cdot5\). A prime factor of norm \(2\) is \(1+i\), and \((3+i)/(1+i)=(3+i)(1-i)/2=(4-2i)/2=2-i\), which has norm \(5\) and is prime. Since \(2-i=-i(1+2i)\), \(3+i=-i(1+i)(1+2i)\). The ideal \((3+i)\) has index \(10\), and because \(i\equiv-3\pmod{3+i}\) every residue is congruent to an integer, so \(\mathbb Z[i]/(3+i)\cong\mathbb Z/10\).",
 r"\(\alpha=3+i\) とすると \(N(\alpha)=9+1=10=2\cdot5\) です。ノルム \(2\) の素因数は \(1+i\) で、\((3+i)/(1+i)=(3+i)(1-i)/2=(4-2i)/2=2-i\) となり、これはノルム \(5\) の素元です。\(2-i=-i(1+2i)\) なので \(3+i=-i(1+i)(1+2i)\) です。イデアル \((3+i)\) の指数は \(10\) で、\(i\equiv-3\pmod{3+i}\) だからどの剰余も整数と合同になり、\(\mathbb Z[i]/(3+i)\cong\mathbb Z/10\) です。",
 r"Unique factorization in \(\mathbb Z[i]\) is up to units and order: \(5=(2+i)(2-i)=(1+2i)(1-2i)\) is one factorization, since \(1+2i=i(2-i)\). The quotient \(\mathbb Z[i]/(\alpha)\) always has \(N(\alpha)\) elements, but it is the cyclic ring \(\mathbb Z/N(\alpha)\) only when \(\gcd(a,b)=1\): \(\mathbb Z[i]/(3)\) is the field with \(9\) elements, not \(\mathbb Z/9\). The Gaussian prime picture is symmetric under the eight symmetries of the square, which are multiplication by units and conjugation.",
 r"\(\mathbb Z[i]\) での一意分解は、単元と順序を除いての一意性です。\(1+2i=i(2-i)\) なので、\(5=(2+i)(2-i)=(1+2i)(1-2i)\) は同じ一つの分解です。商 \(\mathbb Z[i]/(\alpha)\) の元の個数はいつも \(N(\alpha)\) ですが、それが巡回的な環 \(\mathbb Z/N(\alpha)\) になるのは \(\gcd(a,b)=1\) のときだけです。\(\mathbb Z[i]/(3)\) は元が \(9\) 個の体で、\(\mathbb Z/9\) ではありません。ガウス素数の図が正方形の八つの対称性で不変なのは、それらが単元倍と複素共役だからです。",
 'Why can a prime p that is 3 mod 4 never be a sum of two squares?','4 で割って 3 余る素数 p が二つの平方数の和にならないのはなぜですか？',
 r"Every square is \(0\) or \(1\bmod 4\), so \(x^2+y^2\) is \(0\), \(1\) or \(2\bmod 4\), never \(3\). Hence no Gaussian integer has norm \(p\), and \(p\) has no proper factor in \(\mathbb Z[i]\).",
 r"平方数は 4 で割ると \(0\) か \(1\) 余るので、\(x^2+y^2\) は 4 で割って \(0\)、\(1\)、\(2\) 余り、\(3\) 余ることはありません。したがってノルム \(p\) のガウス整数はなく、\(p\) は \(\mathbb Z[i]\) で真の因子をもちません。",
 [p('a',r'Real part \(a\) of \(\alpha\)',r'\(\alpha\) の実部 \(a\)',-4,4,1,3),p('b',r'Imaginary part \(b\) of \(\alpha\)',r'\(\alpha\) の虚部 \(b\)',-4,4,1,1)]),
L('ring-crt','2. The Chinese remainder theorem on a torus','2. トーラスの上の中国剰余定理',
 r"""In \(\mathbb Z/N\) the residue \(k\) is a unit when \(\gcd(k,N)=1\), and every other non-zero residue is a zero divisor: if \(d=\gcd(k,N)>1\) then \(k\cdot(N/d)\equiv0\). An idempotent is an \(e\) with \(e^2=e\); \(0\) and \(1\) always are, and further ones appear when \(N\) has more than one prime factor.

Try: Drag the gold point on the torus or on the grid to choose an element, and press Play to walk the path of \(1\).

All of this is explained by one map, \(k\mapsto(k\bmod m,\ k\bmod n)\) from \(\mathbb Z/mn\) to the product ring \(\mathbb Z/m\times\mathbb Z/n\), where addition and multiplication act on each coordinate. The map respects both operations, so it is an isomorphism exactly when it is a bijection.

The product is naturally a torus: wrap the \(m\times n\) grid so that row \(m\) is row \(0\) and column \(n\) is column \(0\). The image of \(\mathbb Z/mn\) is the path of \(1=(1,1)\), which steps diagonally and closes when both coordinates return to \(0\), after \(\operatorname{lcm}(m,n)\) steps. If \(\gcd(m,n)=1\) the path visits every one of the \(mn\) cells, and that is the Chinese remainder theorem.

Then a residue is a unit exactly when both coordinates are units, which gives \(\varphi(mn)=\varphi(m)\varphi(n)\), and, when \(m\) and \(n\) are prime powers, the idempotents are the cells with coordinates in \(\{0,1\}\). If \(\gcd(m,n)=g>1\) the path closes early and misses \(g-1\) parallel copies of itself.""",
 r"""\(\mathbb Z/N\) では、\(\gcd(k,N)=1\) のとき剰余 \(k\) は単元で、それ以外の 0 でない剰余はすべて零因子です。\(d=\gcd(k,N)>1\) なら \(k\cdot(N/d)\equiv0\) となるからです。冪等元とは \(e^2=e\) となる \(e\) のことで、\(0\) と \(1\) はいつも冪等元です。\(N\) が 2 種類以上の素因数をもつと、ほかの冪等元も現れます。

試す：トーラスか格子の上の金色の点をドラッグして元を選び、再生を押して \(1\) の道筋をたどってください。

これらはすべて一つの写像で説明できます。\(\mathbb Z/mn\) から直積環 \(\mathbb Z/m\times\mathbb Z/n\) への写像 \(k\mapsto(k\bmod m,\ k\bmod n)\) です。直積環では加法も乗法も成分ごとに行います。この写像は二つの演算を保つので、全単射であることと同型であることは同じです。

直積は自然にトーラスになります。\(m\times n\) の格子を、\(m\) 行目が \(0\) 行目に、\(n\) 列目が \(0\) 列目に重なるように巻くのです。\(\mathbb Z/mn\) の像は \(1=(1,1)\) の道筋で、斜めに 1 歩ずつ進み、二つの成分が同時に \(0\) に戻ったとき、つまり \(\operatorname{lcm}(m,n)\) 歩で閉じます。\(\gcd(m,n)=1\) なら道筋は \(mn\) 個のマスをすべて訪れます。これが中国剰余定理です。

このとき剰余が単元であるのは両方の成分が単元であるときで、ここから \(\varphi(mn)=\varphi(m)\varphi(n)\) が出ます。\(m\) と \(n\) が素数の冪なら、冪等元は成分が \(\{0,1\}\) に入るマスです。\(\gcd(m,n)=g>1\) なら道筋は早く閉じ、自分を平行にずらした \(g-1\) 本の道筋を取りこぼします。""",
 [('Chinese remainder theorem','中国剰余定理',r"\begin{aligned}&\mathbb Z/mn\ \xrightarrow{\ \sim\ }\ \mathbb Z/m\times\mathbb Z/n\\&k\mapsto(k\bmod m,\ k\bmod n)\\&\text{if}\ \gcd(m,n)=1\end{aligned}"),
  ('For ideals','イデアルの形',r"\begin{aligned}&R/(I\cap J)\cong R/I\times R/J\\&\text{if}\ I+J=R\end{aligned}"),
  ('Counting units','単元の個数',r"\varphi(mn)=\varphi(m)\,\varphi(n)"),
  ('Counting idempotents','冪等元の個数',r"\#\{e^2=e\}=2^{\omega(N)}")],
 r"For \(m=4\), \(n=5\): to find \(k\equiv3\pmod 4\) and \(k\equiv2\pmod 5\), write \(k=3+4t\); then \(4t\equiv-1\equiv4\pmod 5\), so \(t=1\) and \(k=7\). It is a unit, with inverse \(3\) since \(21\equiv1\pmod{20}\). The idempotents of \(\mathbb Z/20\) are the preimages of \((0,0),(1,1),(1,0),(0,1)\): \(0\), \(1\), \(5\) and \(16\). Indeed \(5^2=25\equiv5\), \(16^2=256\equiv16\), and \(5+16\equiv1\).",
 r"\(m=4\)、\(n=5\) とします。\(k\equiv3\pmod 4\) かつ \(k\equiv2\pmod 5\) となる \(k\) を求めるには、\(k=3+4t\) とおきます。すると \(4t\equiv-1\equiv4\pmod 5\) なので \(t=1\)、\(k=7\) です。これは単元で、\(21\equiv1\pmod{20}\) だから逆元は \(3\) です。\(\mathbb Z/20\) の冪等元は \((0,0),(1,1),(1,0),(0,1)\) の逆像で、\(0\)、\(1\)、\(5\)、\(16\) です。実際 \(5^2=25\equiv5\)、\(16^2=256\equiv16\)、\(5+16\equiv1\) です。",
 r"Coprimality is essential: \(\mathbb Z/4\not\cong\mathbb Z/2\times\mathbb Z/2\), because \(1\in\mathbb Z/4\) has additive order \(4\) while every element of the product has order at most \(2\), and \(\mathbb Z/4\) has the non-zero nilpotent \(2\), which a product of fields cannot have. The torus is a drawing of the product ring; nearness on its surface means nothing arithmetically except that neighboring cells differ by \(1\) in one coordinate. The count \(2^{\omega(N)}\) of idempotents uses the number \(\omega(N)\) of distinct primes of \(N\), not their multiplicity.",
 r"互いに素という条件は欠かせません。\(\mathbb Z/4\not\cong\mathbb Z/2\times\mathbb Z/2\) です。\(\mathbb Z/4\) の \(1\) の加法的位数は \(4\) ですが、直積のどの元の位数も \(2\) 以下だからです。また \(\mathbb Z/4\) には 0 でない冪零元 \(2\) があり、体の直積にはそれがありません。トーラスは直積環を描いたもので、表面上の近さには算術的な意味はなく、隣のマスとは一方の成分が \(1\) だけ違うということだけです。冪等元の個数 \(2^{\omega(N)}\) に使うのは、\(N\) の相異なる素因数の個数 \(\omega(N)\) で、重複度ではありません。",
 'How many idempotents does Z/30 have?','Z/30 には冪等元がいくつありますか？',
 r"Eight. \(30=2\cdot3\cdot5\), so \(\mathbb Z/30\cong\mathbb Z/2\times\mathbb Z/3\times\mathbb Z/5\), a product of fields, each with only the idempotents \(0\) and \(1\). An idempotent picks one of the two in each factor: \(2^3=8\).",
 r"8 個です。\(30=2\cdot3\cdot5\) なので \(\mathbb Z/30\cong\mathbb Z/2\times\mathbb Z/3\times\mathbb Z/5\) で、これは体の直積です。各体の冪等元は \(0\) と \(1\) だけなので、各成分でどちらかを選んで \(2^3=8\) 個です。",
 [p('m',r'Modulus \(m\)',r'法 \(m\)',2,9,1,4),p('n',r'Modulus \(n\)',r'法 \(n\)',2,9,1,5),p('r',r'Residue mod \(m\)',r'\(m\) を法とする剰余',0,8,1,1),p('s',r'Residue mod \(n\)',r'\(n\) を法とする剰余',0,8,1,4)]),
L('ring-ideals','3. Where unique factorization fails, and how ideals repair it','3. 一意分解が崩れるところと、イデアルによる修復',
 r"""In \(\mathbb Z[\sqrt{-5}]\) the norm \(N(x+y\sqrt{-5})=x^2+5y^2\) never takes the values \(2\) or \(3\). So \(2\), \(3\) and \(1\pm\sqrt{-5}\), of norms \(4\), \(9\) and \(6\), have no proper factors: they are irreducible. Yet \(6=2\cdot3=(1+\sqrt{-5})(1-\sqrt{-5})\), and \(2\) divides that product without dividing either factor, so \(2\) is irreducible but not prime.

Try: Drag \(\alpha\) and \(\beta\) to generate an ideal, and read its basis, norm, prime factorization and class.

Ideals restore order. An ideal is a sublattice \(I\) of the lattice \(\mathbb Z+\mathbb Z\sqrt{-5}\), closed under multiplication by \(\sqrt{-5}\); it has a basis \(\{A,\ B+C\sqrt{-5}\}\) and norm \(N(I)=AC=[R:I]\). The ideal \(\mathfrak p_2=(2,1+\sqrt{-5})\) has norm \(2\), so it is prime, and it is not principal, because a generator would need norm \(2\). With \(\mathfrak p_3=(3,1+\sqrt{-5})\) and \(\bar{\mathfrak p}_3=(3,1-\sqrt{-5})\) one checks \((2)=\mathfrak p_2^2\), \((3)=\mathfrak p_3\bar{\mathfrak p}_3\), \((1+\sqrt{-5})=\mathfrak p_2\mathfrak p_3\) and \((1-\sqrt{-5})=\mathfrak p_2\bar{\mathfrak p}_3\): both factorizations of \(6\) are groupings of the single product \(\mathfrak p_2^2\mathfrak p_3\bar{\mathfrak p}_3\).

Which ideals are principal? Scale and turn the lattice of \(I\) so that its shortest vector is \(1\); the other basis vector \(\tau\) can be moved by \(\tau\mapsto\tau+1\) and \(\tau\mapsto-1/\tau\) into the fundamental domain of \(\mathrm{SL}_2(\mathbb Z)\). Principal ideals are rotated, scaled copies of the ring itself and land on \(\tau=i\sqrt5\); every other ideal lands on \(\tau=\tfrac{-1+i\sqrt5}{2}\). Equivalently the norm form \(N(\gamma)/N(I)\) reduces to \(x^2+5y^2\) or to \(2x^2+2xy+3y^2\). There are two classes, and the class group is \(\mathbb Z/2\).""",
 r"""\(\mathbb Z[\sqrt{-5}]\) では、ノルム \(N(x+y\sqrt{-5})=x^2+5y^2\) は値 \(2\) や \(3\) を決してとりません。したがって、ノルムがそれぞれ \(4\)、\(9\)、\(6\) の \(2\)、\(3\)、\(1\pm\sqrt{-5}\) には真の因子がなく、既約です。ところが \(6=2\cdot3=(1+\sqrt{-5})(1-\sqrt{-5})\) で、\(2\) はこの積を割るのにどちらの因子も割らないので、\(2\) は既約ですが素元ではありません。

試す：\(\alpha\) と \(\beta\) をドラッグしてイデアルを生成し、その基底、ノルム、素イデアル分解、類を読み取ってください。

秩序を回復するのはイデアルです。イデアルとは格子 \(\mathbb Z+\mathbb Z\sqrt{-5}\) の部分格子 \(I\) で、\(\sqrt{-5}\) を掛けても閉じているものです。基底 \(\{A,\ B+C\sqrt{-5}\}\) をもち、ノルムは \(N(I)=AC=[R:I]\) です。イデアル \(\mathfrak p_2=(2,1+\sqrt{-5})\) のノルムは \(2\) なので素イデアルで、単項ではありません。生成元があればノルムが \(2\) でなければならないからです。\(\mathfrak p_3=(3,1+\sqrt{-5})\)、\(\bar{\mathfrak p}_3=(3,1-\sqrt{-5})\) とおくと、\((2)=\mathfrak p_2^2\)、\((3)=\mathfrak p_3\bar{\mathfrak p}_3\)、\((1+\sqrt{-5})=\mathfrak p_2\mathfrak p_3\)、\((1-\sqrt{-5})=\mathfrak p_2\bar{\mathfrak p}_3\) が確かめられます。\(6\) の二つの分解は、ただ一つの積 \(\mathfrak p_2^2\mathfrak p_3\bar{\mathfrak p}_3\) のまとめ方の違いにすぎません。

では、どのイデアルが単項でしょうか。\(I\) の格子を、最も短いベクトルが \(1\) になるように拡大・回転すると、もう一つの基底ベクトル \(\tau\) は \(\tau\mapsto\tau+1\) と \(\tau\mapsto-1/\tau\) で \(\mathrm{SL}_2(\mathbb Z)\) の基本領域に移せます。単項イデアルは環そのものを回転・拡大したものなので \(\tau=i\sqrt5\) に行き着き、それ以外のイデアルはすべて \(\tau=\tfrac{-1+i\sqrt5}{2}\) に行き着きます。同じことですが、ノルム形式 \(N(\gamma)/N(I)\) は \(x^2+5y^2\) か \(2x^2+2xy+3y^2\) に簡約されます。類は二つで、類群は \(\mathbb Z/2\) です。""",
 [('Two factorizations','二つの分解',r"6=2\cdot3=(1+\sqrt{-5})(1-\sqrt{-5})"),
  ('Into prime ideals','素イデアルへの分解',r"\begin{aligned}(2)&=\mathfrak p_2^2\\(3)&=\mathfrak p_3\bar{\mathfrak p}_3\\(1+\sqrt{-5})&=\mathfrak p_2\mathfrak p_3\\(1-\sqrt{-5})&=\mathfrak p_2\bar{\mathfrak p}_3\end{aligned}"),
  ('Norm of an ideal','イデアルのノルム',r"N(I)=[R:I]=AC"),
  ('Two shapes','二つの形',r"\begin{aligned}\frac{N(\gamma)}{N(I)}\sim{}&x^2+5y^2\\&\text{or}\ 2x^2+2xy+3y^2\end{aligned}"),
  ('Class group','類群',r"\operatorname{Cl}(\mathbb Z[\sqrt{-5}])\cong\mathbb Z/2")],
 r"Square \(\mathfrak p_2=(2,1+\sqrt{-5})\): the products of generators are \(4\), \(2+2\sqrt{-5}\) and \((1+\sqrt{-5})^2=-4+2\sqrt{-5}\). The difference of the last two is \(6\), and \(\gcd(4,6)=2\), so \(2\in\mathfrak p_2^2\), and every generator is a multiple of \(2\). Hence \(\mathfrak p_2^2=(2)\), a principal ideal, while \(\mathfrak p_2\) itself is not: its class has order \(2\). The norm form of \(\mathfrak p_2\) is \(N(2x+(1+\sqrt{-5})y)/2=2x^2+2xy+3y^2\), which never equals \(1\).",
 r"\(\mathfrak p_2=(2,1+\sqrt{-5})\) を 2 乗します。生成元どうしの積は \(4\)、\(2+2\sqrt{-5}\)、\((1+\sqrt{-5})^2=-4+2\sqrt{-5}\) です。後の二つの差は \(6\) で、\(\gcd(4,6)=2\) なので \(2\in\mathfrak p_2^2\) です。また、どの生成元も \(2\) の倍数です。したがって \(\mathfrak p_2^2=(2)\) は単項イデアルですが、\(\mathfrak p_2\) 自身は単項ではありません。その類の位数は \(2\) です。\(\mathfrak p_2\) のノルム形式は \(N(2x+(1+\sqrt{-5})y)/2=2x^2+2xy+3y^2\) で、決して \(1\) になりません。",
 r"Irreducible and prime are different words here: \(2\) is irreducible, but \(2\mid(1+\sqrt{-5})(1-\sqrt{-5})\) while \(\tfrac{1\pm\sqrt{-5}}{2}\notin\mathbb Z[\sqrt{-5}]\). Unique factorization into prime ideals holds because \(\mathbb Z[\sqrt{-5}]\) is the full ring of integers of \(\mathbb Q(\sqrt{-5})\) (as \(-5\equiv3\pmod 4\)); in a smaller order such as \(\mathbb Z[\sqrt{-3}]\) it can fail even for ideals. The reduction to \(\tau\) uses the lattice shape up to rotation and scaling, and the two class points are exact, not schematic.",
 r"ここでは既約と素は別の言葉です。\(2\) は既約ですが、\(2\mid(1+\sqrt{-5})(1-\sqrt{-5})\) なのに \(\tfrac{1\pm\sqrt{-5}}{2}\notin\mathbb Z[\sqrt{-5}]\) です。素イデアルへの一意分解が成り立つのは、\(-5\equiv3\pmod 4\) なので \(\mathbb Z[\sqrt{-5}]\) が \(\mathbb Q(\sqrt{-5})\) の整数環全体だからです。\(\mathbb Z[\sqrt{-3}]\) のようなより小さい整環では、イデアルについてさえ成り立たないことがあります。\(\tau\) への簡約では、回転と拡大を除いた格子の形を使っています。二つの類の点は正確な位置で、模式図ではありません。",
 'Why is 2 not a prime element of Z[sqrt(-5)], although it is irreducible?','2 は既約なのに、Z[√-5] の素元でないのはなぜですか？',
 r"\(2\) divides \(6=(1+\sqrt{-5})(1-\sqrt{-5})\), but it divides neither factor, since \(\tfrac{1\pm\sqrt{-5}}{2}\) is not in the ring. A prime element dividing a product must divide a factor.",
 r"\(2\) は \(6=(1+\sqrt{-5})(1-\sqrt{-5})\) を割りますが、\(\tfrac{1\pm\sqrt{-5}}{2}\) は環に入らないので、どちらの因子も割りません。素元なら、積を割るときは必ずどちらかの因子を割ります。",
 [p('a1',r'\(\alpha=a_1+b_1\sqrt{-5}\): \(a_1\)',r'\(\alpha=a_1+b_1\sqrt{-5}\) の \(a_1\)',-6,6,1,2),p('b1',r'\(\alpha\): \(b_1\)',r'\(\alpha\) の \(b_1\)',-2,2,1,0),p('a2',r'\(\beta=a_2+b_2\sqrt{-5}\): \(a_2\)',r'\(\beta=a_2+b_2\sqrt{-5}\) の \(a_2\)',-6,6,1,1),p('b2',r'\(\beta\): \(b_2\)',r'\(\beta\) の \(b_2\)',-2,2,1,1)])])
