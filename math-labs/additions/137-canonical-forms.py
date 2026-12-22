
# Addition by hand: canonical forms, the Jordan form and the minimal polynomial (exec'd by build.py). Lab 2 is 3D.
add_expansion('canonical-forms','Canonical forms: Jordan form and the minimal polynomial','標準形：ジョルダン標準形と最小多項式',r"""Two square matrices are similar, \(B=P^{-1}AP\), when they are the same linear map written in two bases. A canonical form picks one matrix in each similarity class, so that two matrices are similar exactly when their canonical forms agree, and it shows the structure of the map at a glance. Diagonal matrices are the ideal, but not every matrix is diagonalizable: the shear \(\begin{pmatrix}1&1\\0&1\end{pmatrix}\) has the single eigenvalue 1 and only one line of eigenvectors.

Over \(\mathbb C\) the Jordan normal form says what happens instead. Every matrix is similar to a block diagonal matrix \(J=J_{k_1}(\lambda_1)\oplus\cdots\oplus J_{k_s}(\lambda_s)\), unique up to the order of the blocks, where the Jordan block \(J_k(\lambda)=\lambda I+N\) has \(\lambda\) on the diagonal and ones just above it. Each block comes from a chain of generalized eigenvectors \(v_k\mapsto v_{k-1}\mapsto\cdots\mapsto v_1\mapsto0\) under \(N=A-\lambda I\), and the block sizes are read off from ranks alone: the number of blocks for \(\lambda\) of size at least \(k\) is \(\operatorname{rank}(A-\lambda I)^{k-1}-\operatorname{rank}(A-\lambda I)^k\).

Polynomials give a second view. The characteristic polynomial \(\chi(t)=\det(tI-A)\) has each eigenvalue to the power of its algebraic multiplicity, the total size of its blocks, and the Cayley-Hamilton theorem says \(\chi(A)=0\). The minimal polynomial \(m\) is the monic polynomial of least degree with \(m(A)=0\); it divides every polynomial that kills \(A\), and in it each eigenvalue appears to the power of its largest block, so \(A\) is diagonalizable exactly when \(m\) has no repeated root.

Over any field, even without eigenvalues, the rational canonical form takes over: \(A\) is similar to a direct sum of companion matrices of its invariant factors \(d_1\mid d_2\mid\cdots\mid d_r=m\), whose product is \(\chi\). The Jordan form is what makes \(e^{tA}\) and \(A^n\) computable, with the polynomial factors \(t^{j}e^{\lambda t}\) and \(\binom nj\lambda^{n-j}\) that a block contributes.

The experiments read the Jordan form of a matrix you edit from the ranks of its powers, walk a vector down a Jordan chain in space while the unit cell collapses dimension by dimension, and evaluate \(\chi\), \(m\) and a proper divisor of \(m\) at the Jordan and rational canonical forms by Horner's rule.""",r"""二つの正方行列が相似 \(B=P^{-1}AP\) であるとは、同じ線形写像を二つの基底で書いたものであることです。標準形とは、各相似類から一つの行列を選ぶ方法で、二つの行列が相似であるのは標準形が一致するときに限り、しかも写像の構造がひと目でわかるようにします。理想は対角行列ですが、すべての行列が対角化できるわけではありません。せん断 \(\begin{pmatrix}1&1\\0&1\end{pmatrix}\) の固有値は 1 だけで、固有ベクトルは 1 本の直線しかありません。

\(\mathbb C\) 上では、代わりに何が起こるかをジョルダン標準形が教えてくれます。どの行列もブロック対角行列 \(J=J_{k_1}(\lambda_1)\oplus\cdots\oplus J_{k_s}(\lambda_s)\) と相似で、これはブロックの順序を除いて一意です。ジョルダン細胞 \(J_k(\lambda)=\lambda I+N\) は対角に \(\lambda\)、そのすぐ上に 1 が並ぶ行列です。各細胞は \(N=A-\lambda I\) による一般化固有ベクトルの鎖 \(v_k\mapsto v_{k-1}\mapsto\cdots\mapsto v_1\mapsto0\) から生まれ、細胞の大きさは階数だけから読み取れます。\(\lambda\) の大きさ \(k\) 以上の細胞の数は \(\operatorname{rank}(A-\lambda I)^{k-1}-\operatorname{rank}(A-\lambda I)^k\) です。

多項式からも見ることができます。特性多項式 \(\chi(t)=\det(tI-A)\) では、各固有値が代数的重複度、つまり細胞の大きさの合計を指数として現れ、ケイリー・ハミルトンの定理は \(\chi(A)=0\) を主張します。最小多項式 \(m\) は \(m(A)=0\) となる最小次数のモニック多項式です。\(A\) を消すすべての多項式を割り切り、各固有値は最大の細胞の大きさを指数として現れます。したがって \(A\) が対角化可能なのは、\(m\) が重根をもたないときに限ります。

固有値がなくても、任意の体の上では有理標準形が使えます。\(A\) は不変因子 \(d_1\mid d_2\mid\cdots\mid d_r=m\) のコンパニオン行列の直和と相似で、不変因子の積は \(\chi\) です。ジョルダン標準形によって \(e^{tA}\) や \(A^n\) が計算できるようになり、細胞は多項式の因子 \(t^{j}e^{\lambda t}\) や \(\binom nj\lambda^{n-j}\) を与えます。

ここでの実験では、自分で編集した行列のジョルダン標準形をべきの階数から読み取り、空間の中でベクトルをジョルダン鎖に沿って下ろしながら単位胞が 1 次元ずつつぶれる様子を見て、ジョルダン標準形と有理標準形に \(\chi\)、\(m\)、\(m\) の真の約数をホーナー法で代入します。""",'foundations','Linear algebra (matrices, rank, determinants, eigenvalues and eigenvectors, change of basis), polynomials and their roots, and the first ideas of linear operators','線形代数（行列、階数、行列式、固有値と固有ベクトル、基底の変換）、多項式とその根、線形作用素の初歩','J. Hefferon · Linear Algebra, Chapter Five: Similarity (free textbook)','https://hefferon.net/linearalgebra/',[
L('cnf-ranks','1. Reading the Jordan form from ranks','1. 階数からジョルダン標準形を読む',
 r"""For an eigenvalue \(\lambda\) put \(N=A-\lambda I\) and \(r_k=\operatorname{rank}N^k\), with \(r_0=n\). On a Jordan block \(J_b(\lambda)\), \(N\) is a shift that sends each chain vector to the previous one, so \(N^k\) on that block has rank \(\max(b-k,0)\): it loses one dimension per power until the block is used up.

Try: Click entries to change them and watch the diagram rebuild itself; drag the gold point to choose the power \(k\), and the gold dots, the first \(k\) columns, are a basis count of \(\ker N^k\).

Adding over the blocks, the drop \(r_{k-1}-r_k\) counts the blocks of size at least \(k\), and blocks for other eigenvalues do not contribute at all, because \(N\) is invertible on them. These drops are the column lengths of a dot diagram (a Young diagram) whose rows are the blocks, so the Jordan form is read off the ranks without finding a single eigenvector.

The first drop \(n-r_1=\dim\ker(A-\lambda I)\) is the geometric multiplicity, the number of blocks; the ranks stop falling at \(k=\) the largest block, which is the exponent of \((t-\lambda)\) in the minimal polynomial; and the final value \(n-r_n\) is the algebraic multiplicity. Since similar matrices have the same ranks of all these powers, two matrices with the same eigenvalues are similar exactly when all these ranks agree.

The matrix here is upper triangular, so its eigenvalues are its diagonal entries; this loses nothing, since every complex matrix is similar to an upper triangular one.""",
 r"""固有値 \(\lambda\) について \(N=A-\lambda I\)、\(r_k=\operatorname{rank}N^k\)（\(r_0=n\)）とおきます。ジョルダン細胞 \(J_b(\lambda)\) の上では \(N\) は鎖の各ベクトルを一つ前のベクトルへ送るずらしなので、その細胞上の \(N^k\) の階数は \(\max(b-k,0)\) です。べきを一つ上げるごとに 1 次元ずつ失い、細胞を使い切ると止まります。

試す：成分をクリックして値を変えると、点図形が組み直されます。金色の点をドラッグするとべき \(k\) が選べ、最初の \(k\) 列の金色の点の数が \(\ker N^k\) の次元です。

細胞について足し合わせると、落差 \(r_{k-1}-r_k\) は大きさ \(k\) 以上の細胞の数になります。ほかの固有値の細胞の上では \(N\) は可逆なので、まったく寄与しません。これらの落差は、各行が一つの細胞である点図形（ヤング図形）の列の長さです。したがって固有ベクトルを一つも求めずに、階数からジョルダン標準形が読み取れます。

最初の落差 \(n-r_1=\dim\ker(A-\lambda I)\) は幾何的重複度、つまり細胞の数です。階数が減らなくなるのは \(k\) が最大の細胞の大きさに達したときで、これは最小多項式における \((t-\lambda)\) の指数です。最後の値 \(n-r_n\) は代数的重複度です。相似な行列はこれらのべきの階数がすべて等しいので、同じ固有値をもつ二つの行列が相似であるのは、これらの階数がすべて一致するときに限ります。

ここでの行列は上三角なので、固有値は対角成分です。どの複素行列も上三角行列と相似なので、これで一般性は失われません。""",
 [('Ranks of the powers','べきの階数',r"r_k=\operatorname{rank}(A-\lambda I)^k"),
  ('Counting blocks','細胞の数',r"\begin{aligned}\#\{\text{blocks of size}\ge k\}&=r_{k-1}-r_k\\\#\{\text{blocks of size}=k\}&=r_{k-1}-2r_k+r_{k+1}\end{aligned}"),
  ('Kernel of a power','べきの核',r"\dim\ker(A-\lambda I)^k=\sum_i\min(b_i,k)")],
 r"The first preset has the single eigenvalue \(\lambda=1\) and ranks \(r_0,\dots,r_4=6,3,1,0,0\). The drops are \(3,2,1\): three blocks of size at least 1, two of size at least 2, one of size at least 3. Read by rows, the dot diagram has rows of lengths 3, 2, 1, so \(A\sim J_3(1)\oplus J_2(1)\oplus J_1(1)\), the minimal polynomial is \((t-1)^3\), and \(\dim\ker(A-I)^2=3+2=5\).",
 r"1 番目のプリセットの固有値は \(\lambda=1\) だけで、階数は \(r_0,\dots,r_4=6,3,1,0,0\) です。落差は \(3,2,1\) で、大きさ 1 以上の細胞が 3 個、2 以上が 2 個、3 以上が 1 個です。点図形を行ごとに読むと行の長さは 3、2、1 なので、\(A\sim J_3(1)\oplus J_2(1)\oplus J_1(1)\)、最小多項式は \((t-1)^3\)、\(\dim\ker(A-I)^2=3+2=5\) です。",
 r"The ranks must be exact. In floating point a tiny pivot can look like zero or not, and the Jordan form is not a continuous function of the entries: an arbitrarily small change can split a block into distinct eigenvalues. That is why the experiment uses integer matrices and exact elimination, and why numerical work prefers the Schur form or the singular value decomposition. Over \(\mathbb R\) a matrix with non-real eigenvalues has no real Jordan form of this kind; one uses the complex form or the real form with \(2\times2\) rotation blocks.",
 r"階数は厳密でなければなりません。浮動小数点では小さなピボットが零に見えるかどうかが微妙で、ジョルダン標準形は成分の連続関数ではありません。いくらでも小さな変化で、細胞が異なる固有値に分かれることがあります。そのためこの実験では整数行列と厳密な消去を使い、数値計算ではシュール分解や特異値分解が好まれます。\(\mathbb R\) 上では、実でない固有値をもつ行列にはこの形の実ジョルダン標準形はありません。複素数の標準形を使うか、\(2\times2\) の回転ブロックを使う実標準形を使います。",
 r'Why is the number of Jordan blocks for \(\lambda\) equal to \(\dim\ker(A-\lambda I)\)?',r'\(\lambda\) のジョルダン細胞の数が \(\dim\ker(A-\lambda I)\) に等しいのはなぜですか？',
 r"On each block \(J_b(\lambda)\) the matrix \(N=J_b(\lambda)-\lambda I\) is a shift of rank \(b-1\), so its kernel is one-dimensional, spanned by the bottom of the chain. Blocks for other eigenvalues contribute nothing, so \(\dim\ker(A-\lambda I)\) counts one eigenvector per block of \(\lambda\).",
 r"各細胞 \(J_b(\lambda)\) の上で \(N=J_b(\lambda)-\lambda I\) は階数 \(b-1\) のずらしなので、核は 1 次元で、鎖の最後のベクトルで張られます。ほかの固有値の細胞は寄与しないので、\(\dim\ker(A-\lambda I)\) は \(\lambda\) の細胞ごとに 1 本の固有ベクトルを数えます。",
 [c('preset','Starting matrix','最初の行列',0,5,1,0,[['1','1'],['2','2'],['3','3'],['4','4'],['5','5'],['6','6']]),c('lam',r'Eigenvalue \(\lambda\)',r'固有値 \(\lambda\)',0,2,1,1,[[r'\(0\)',r'\(0\)'],[r'\(1\)',r'\(1\)'],[r'\(2\)',r'\(2\)']]),p('k',r'Power \(k\)',r'べき \(k\)',0,6,1,2)]),
L('cnf-chain','2. A Jordan chain in space','2. 空間の中のジョルダン鎖',
 r"""Take \(A=\lambda I+N\) on \(\mathbb R^3\) with \(N\) nilpotent. Everything about the Jordan structure lives in \(N\), and the scalar part \(\lambda I\) only rescales. For a single block \(J_3(\lambda)\) there is a basis \(v_1,v_2,v_3\), a Jordan chain, with \(Nv_3=v_2\), \(Nv_2=v_1\), \(Nv_1=0\): only \(v_1\) is an eigenvector, and \(v_2\), \(v_3\) are generalized eigenvectors, killed by \(N^2\) and \(N^3\). In chain coordinates \(N\) is a shift, \(N(c_1,c_2,c_3)=(c_2,c_3,0)\), and this is all a nilpotent Jordan block does.

Try: Drag \(x\) in space or its coordinates on the right.

Geometrically the subspaces \(\ker N\subset\ker N^2\subset\ker N^3=\mathbb R^3\) form a flag, a line inside a plane inside space, and \(N\) carries each one into the previous: the unit cell spanned by the chain is flattened by \(N\) onto the plane \(\operatorname{im}N=\ker N^2\), by \(N^2\) onto the eigenvector line, and by \(N^3\) to the origin. With blocks of sizes 2 and 1 the chain is shorter: \(\ker N\) is a plane and \(N^2=0\) already; with three blocks of size 1, \(N=0\) and \(A=\lambda I\).

The height of a vector \(x\), the least \(k\) with \(N^kx=0\), tells you how long a chain starts at \(x\), and a basis of chains is exactly what puts \(A\) into Jordan form. Because \(\lambda I\) and \(N\) commute, \(A^m=\sum_j\binom mj\lambda^{m-j}N^j\) and \(e^{tA}=e^{\lambda t}(I+tN+\tfrac{t^2}{2}N^2)\): the shift is where the polynomial factors come from.""",
 r"""\(\mathbb R^3\) 上で \(N\) を冪零として \(A=\lambda I+N\) を考えます。ジョルダン構造はすべて \(N\) にあり、スカラー部分 \(\lambda I\) は伸縮するだけです。細胞が一つ \(J_3(\lambda)\) のときは、\(Nv_3=v_2\)、\(Nv_2=v_1\)、\(Nv_1=0\) を満たす基底 \(v_1,v_2,v_3\)、つまりジョルダン鎖があります。固有ベクトルは \(v_1\) だけで、\(v_2\)、\(v_3\) はそれぞれ \(N^2\)、\(N^3\) で消える一般化固有ベクトルです。鎖の座標では \(N\) はずらし \(N(c_1,c_2,c_3)=(c_2,c_3,0)\) で、冪零なジョルダン細胞がすることはこれだけです。

試す：空間の中で \(x\) をドラッグするか、右の座標を動かしてください。

幾何的には、部分空間 \(\ker N\subset\ker N^2\subset\ker N^3=\mathbb R^3\) は旗、つまり空間の中の平面の中の直線をなし、\(N\) はそれぞれを一つ前のものへ送ります。鎖が張る単位胞は、\(N\) で平面 \(\operatorname{im}N=\ker N^2\) に、\(N^2\) で固有ベクトルの直線に、\(N^3\) で原点につぶされます。細胞の大きさが 2 と 1 なら鎖は短く、\(\ker N\) は平面で、すでに \(N^2=0\) です。大きさ 1 の細胞が三つなら \(N=0\) で \(A=\lambda I\) です。

ベクトル \(x\) の高さ、つまり \(N^kx=0\) となる最小の \(k\) は、\(x\) から始まる鎖の長さを表します。鎖からなる基底こそが、\(A\) をジョルダン標準形にする基底です。\(\lambda I\) と \(N\) は可換なので \(A^m=\sum_j\binom mj\lambda^{m-j}N^j\)、\(e^{tA}=e^{\lambda t}(I+tN+\tfrac{t^2}{2}N^2)\) となり、多項式の因子はこのずらしから生まれます。""",
 [('Scalar plus nilpotent','スカラーと冪零の和',r"A=\lambda I+N"),
  ('Jordan chain','ジョルダン鎖',r"Nv_3=v_2,\ Nv_2=v_1,\ Nv_1=0"),
  ('Shift in coordinates','座標のずらし',r"N(c_1,c_2,c_3)=(c_2,c_3,0)"),
  ('Exponential','指数関数',r"e^{tA}=e^{\lambda t}\Bigl(I+tN+\tfrac{t^2}{2}N^2\Bigr)")],
 r"Let \(A=J_3(2)\) and \(x=v_3\), with chain coordinates \((0,0,1)\). Then \(Nx=(0,1,0)\), \(N^2x=(1,0,0)\) and \(N^3x=0\), so \(x\) has height 3 and \(x,Nx,N^2x\) is a basis. Its orbit under \(A\) is \(A^mx=2^mv_3+m2^{m-1}v_2+\binom m2 2^{m-2}v_1\); for \(m=5\) that is \((80,80,32)\), and the first coordinate grows like \(m^2\,2^m\) instead of \(2^m\).",
 r"\(A=J_3(2)\)、鎖の座標が \((0,0,1)\) の \(x=v_3\) とします。\(Nx=(0,1,0)\)、\(N^2x=(1,0,0)\)、\(N^3x=0\) なので、\(x\) の高さは 3 で、\(x,Nx,N^2x\) は基底です。\(A\) による軌道は \(A^mx=2^mv_3+m2^{m-1}v_2+\binom m2 2^{m-2}v_1\) で、\(m=5\) なら \((80,80,32)\) です。第 1 座標は \(2^m\) ではなく \(m^2\,2^m\) のように増えます。",
 r"A Jordan chain is not unique: \(v_3\) may be any vector outside \(\ker N^2\), and then \(v_2,v_1\) are determined by it, so the chain basis can be skewed in many ways, as the gray vectors here are. What is unique is the flag of kernels and the block sizes. The vectors are drawn to scale in the chain basis shown; a different chain would give a different picture of the same map.",
 r"ジョルダン鎖は一意ではありません。\(v_3\) は \(\ker N^2\) の外のどのベクトルでもよく、それによって \(v_2,v_1\) が決まります。したがって鎖の基底はここでの灰色のベクトルのように、さまざまに斜めにとれます。一意なのは核の旗と細胞の大きさです。ベクトルは示した鎖の基底で正しい縮尺で描いています。別の鎖を選べば、同じ写像が別の絵になります。",
 r'Why does \(N^3=0\) for every nilpotent \(3\times3\) matrix?',r'\(3\times3\) の冪零行列ではなぜ必ず \(N^3=0\) なのですか？',
 r"The kernels \(\ker N\subseteq\ker N^2\subseteq\cdots\) grow strictly until they stop, and once \(\ker N^k=\ker N^{k+1}\) they never grow again. Since \(N\) is nilpotent they must reach \(\mathbb R^3\), and a strictly growing chain of subspaces of \(\mathbb R^3\) has at most three steps, so \(\ker N^3=\mathbb R^3\). The same argument gives \(N^n=0\) in dimension \(n\).",
 r"核の列 \(\ker N\subseteq\ker N^2\subseteq\cdots\) は止まるまで真に増え、一度 \(\ker N^k=\ker N^{k+1}\) となるともう増えません。\(N\) は冪零なので \(\mathbb R^3\) に達するはずで、\(\mathbb R^3\) の部分空間の真に増える列は高々 3 段なので、\(\ker N^3=\mathbb R^3\) です。同じ議論で、\(n\) 次元では \(N^n=0\) です。",
 [c('blk','Jordan blocks','ジョルダン細胞',0,2,1,0,[[r'\(J_3\)',r'\(J_3\)'],[r'\(J_2\oplus J_1\)',r'\(J_2\oplus J_1\)'],[r'\(J_1\oplus J_1\oplus J_1\)',r'\(J_1\oplus J_1\oplus J_1\)']]),p('k',r'Power \(k\) applied to the cell',r'単位胞に当てるべき \(k\)',0,3,1,1),p('c1',r'Chain coordinate \(c_1\) of \(x\)',r'\(x\) の鎖の座標 \(c_1\)',-1.5,1.5,.1,.6),p('c2',r'Chain coordinate \(c_2\) of \(x\)',r'\(x\) の鎖の座標 \(c_2\)',-1.5,1.5,.1,-.8),p('c3',r'Chain coordinate \(c_3\) of \(x\)',r'\(x\) の鎖の座標 \(c_3\)',-1.5,1.5,.1,1.4)]),
L('cnf-minpoly','3. Cayley-Hamilton, the minimal polynomial and the rational form','3. ケイリー・ハミルトンの定理、最小多項式、有理標準形',
 r"""Polynomials can be evaluated at a square matrix, and the set of polynomials \(p\) with \(p(A)=0\) is an ideal: it consists of the multiples of one monic polynomial, the minimal polynomial \(m\).

Try: Choose the blocks of two eigenvalues; Play runs Horner's rule \(H_j=H_{j-1}A+c_jI\) and shows which polynomials reach the zero matrix.

It is not empty, since the \(n^2+1\) matrices \(I,A,\dots,A^{n^2}\) must be linearly dependent, and the Cayley-Hamilton theorem says much more: the characteristic polynomial \(\chi(t)=\det(tI-A)\), of degree \(n\), already kills \(A\), so \(m\) divides \(\chi\).

The Jordan form explains both. On a block \(J_k(\lambda)\), the factor \((t-\lambda)^e\) is \(N^e\), which vanishes exactly when \(e\ge k\), and the other factors are invertible there. So \(p(A)=0\) exactly when each eigenvalue's exponent in \(p\) reaches its largest block: \(m=\prod(t-\lambda)^{\text{largest block}}\), \(\chi=\prod(t-\lambda)^{\text{total size}}\), and lowering any exponent of \(m\) leaves a block alive.

The rational canonical form needs no eigenvalues. The \(i\)-th invariant factor collects the \(i\)-th largest block of every eigenvalue, giving \(d_1\mid d_2\mid\cdots\mid d_r=m\) with \(d_1d_2\cdots d_r=\chi\), and \(A\) is similar to \(R=C(d_1)\oplus\cdots\oplus C(d_r)\), where the companion matrix \(C(p)\) of \(p=t^d+a_{d-1}t^{d-1}+\cdots+a_0\) has ones below the diagonal and \(-a_0,\dots,-a_{d-1}\) in its last column. When \(m=\chi\) there is a single block, \(A\) is similar to \(C(\chi)\), and \(A\) is called cyclic.""",
 r"""多項式には正方行列を代入でき、\(p(A)=0\) となる多項式 \(p\) の全体はイデアルをなします。つまり、一つのモニック多項式、最小多項式 \(m\) の倍数全体です。

試す：二つの固有値の細胞を選んでください。再生するとホーナー法 \(H_j=H_{j-1}A+c_jI\) が実行され、どの多項式が零行列に達するかがわかります。

\(n^2+1\) 個の行列 \(I,A,\dots,A^{n^2}\) は一次従属なので、これは空ではありません。ケイリー・ハミルトンの定理はさらに強く、次数 \(n\) の特性多項式 \(\chi(t)=\det(tI-A)\) がすでに \(A\) を消すと主張します。したがって \(m\) は \(\chi\) を割り切ります。

ジョルダン標準形で両方が説明できます。細胞 \(J_k(\lambda)\) の上で因子 \((t-\lambda)^e\) は \(N^e\) で、これが消えるのはちょうど \(e\ge k\) のときです。ほかの因子はそこで可逆です。したがって \(p(A)=0\) となるのは、\(p\) における各固有値の指数が最大の細胞の大きさに達しているときに限ります。\(m=\prod(t-\lambda)^{\text{最大の細胞}}\)、\(\chi=\prod(t-\lambda)^{\text{大きさの合計}}\) で、\(m\) の指数をどれか一つ下げると細胞が残ります。

有理標準形には固有値が要りません。\(i\) 番目の不変因子は各固有値の \(i\) 番目に大きい細胞を集めたもので、\(d_1\mid d_2\mid\cdots\mid d_r=m\)、\(d_1d_2\cdots d_r=\chi\) となり、\(A\) は \(R=C(d_1)\oplus\cdots\oplus C(d_r)\) と相似です。ここで \(p=t^d+a_{d-1}t^{d-1}+\cdots+a_0\) のコンパニオン行列 \(C(p)\) は、対角のすぐ下に 1 が並び、最後の列が \(-a_0,\dots,-a_{d-1}\) の行列です。\(m=\chi\) のときブロックは一つで、\(A\) は \(C(\chi)\) と相似になり、巡回的であるといいます。""",
 [('Cayley-Hamilton theorem','ケイリー・ハミルトンの定理',r"\chi(A)=0"),
  ('Minimal polynomial','最小多項式',r"m\mid p\iff p(A)=0"),
  ('Exponents from the blocks','細胞から決まる指数',r"\begin{aligned}m(t)&=\prod_\lambda(t-\lambda)^{\max_i b_i(\lambda)}\\\chi(t)&=\prod_\lambda(t-\lambda)^{\sum_i b_i(\lambda)}\end{aligned}"),
  ('Rational canonical form','有理標準形',r"A\sim C(d_1)\oplus\cdots\oplus C(d_r)")],
 r"Take \(J=J_2(1)\oplus J_1(1)\oplus J_2(-1)\), of size 5. Then \(\chi=(t-1)^3(t+1)^2\) and \(m=(t-1)^2(t+1)^2\), of degree 4, so \(J\) is not cyclic. The invariant factors are \(d_1=t-1\) (from the second block of 1) and \(d_2=m=t^4-2t^2+1\), so \(R=C(t-1)\oplus C(t^4-2t^2+1)\): a \(1\times1\) block \((1)\) and a \(4\times4\) companion block with last column \((-1,0,2,0)\). Evaluating \((t-1)(t+1)^2\) instead of \(m\) leaves \(J_2(1)\) alive, and the result is not zero.",
 r"\(J=J_2(1)\oplus J_1(1)\oplus J_2(-1)\)（大きさ 5）とします。\(\chi=(t-1)^3(t+1)^2\)、\(m=(t-1)^2(t+1)^2\)（次数 4）なので、\(J\) は巡回的ではありません。不変因子は \(d_1=t-1\)（1 の 2 番目の細胞から）と \(d_2=m=t^4-2t^2+1\) なので、\(R=C(t-1)\oplus C(t^4-2t^2+1)\) で、\(1\times1\) のブロック \((1)\) と、最後の列が \((-1,0,2,0)\) の \(4\times4\) のコンパニオン行列のブロックからなります。\(m\) の代わりに \((t-1)(t+1)^2\) を代入すると \(J_2(1)\) が残り、結果は零になりません。",
 r"Cayley-Hamilton is not proved by substituting \(t=A\) into \(\det(tI-A)\): that would give the number \(\det(A-A)=0\), not a matrix. The identity is between matrices and needs an argument, for instance through the adjugate or a triangular form. The characteristic and minimal polynomials do not determine the Jordan form in general: \(J_2(0)\oplus J_2(0)\) and \(J_2(0)\oplus J_1(0)\oplus J_1(0)\) share \(\chi=t^4\) and \(m=t^2\) but have different ranks.",
 r"ケイリー・ハミルトンの定理は、\(\det(tI-A)\) に \(t=A\) を代入しても証明できません。それでは数 \(\det(A-A)=0\) が得られるだけで、行列ではありません。これは行列の間の等式で、余因子行列や三角化などを使った議論が必要です。特性多項式と最小多項式は、一般にはジョルダン標準形を決めません。\(J_2(0)\oplus J_2(0)\) と \(J_2(0)\oplus J_1(0)\oplus J_1(0)\) は \(\chi=t^4\)、\(m=t^2\) が同じですが、階数が異なります。",
 r'When is a matrix similar to the companion matrix of its characteristic polynomial?',r'行列がその特性多項式のコンパニオン行列と相似になるのはいつですか？',
 r"Exactly when its minimal polynomial equals its characteristic polynomial, that is, when each eigenvalue has a single Jordan block. Then there is only one invariant factor, \(d_1=\chi\), and the rational canonical form is \(C(\chi)\). Equivalently, some vector \(x\) has \(x,Ax,\dots,A^{n-1}x\) as a basis.",
 r"最小多項式が特性多項式に等しいとき、つまり各固有値のジョルダン細胞が一つだけのときに限ります。そのとき不変因子は \(d_1=\chi\) だけで、有理標準形は \(C(\chi)\) です。言いかえると、\(x,Ax,\dots,A^{n-1}x\) が基底になるベクトル \(x\) が存在します。",
 [c('la',r'Eigenvalue \(\lambda_1\)',r'固有値 \(\lambda_1\)',0,3,1,2,[[r'\(-1\)',r'\(-1\)'],[r'\(0\)',r'\(0\)'],[r'\(1\)',r'\(1\)'],[r'\(2\)',r'\(2\)']]),c('pa',r'Blocks for \(\lambda_1\)',r'\(\lambda_1\) の細胞',0,10,1,4,[[r'\((1)\)',r'\((1)\)'],[r'\((2)\)',r'\((2)\)'],[r'\((1,1)\)',r'\((1,1)\)'],[r'\((3)\)',r'\((3)\)'],[r'\((2,1)\)',r'\((2,1)\)'],[r'\((1,1,1)\)',r'\((1,1,1)\)'],[r'\((4)\)',r'\((4)\)'],[r'\((3,1)\)',r'\((3,1)\)'],[r'\((2,2)\)',r'\((2,2)\)'],[r'\((2,1,1)\)',r'\((2,1,1)\)'],[r'\((1,1,1,1)\)',r'\((1,1,1,1)\)']]),c('lb',r'Eigenvalue \(\lambda_2\)',r'固有値 \(\lambda_2\)',0,3,1,0,[[r'\(-1\)',r'\(-1\)'],[r'\(0\)',r'\(0\)'],[r'\(1\)',r'\(1\)'],[r'\(2\)',r'\(2\)']]),c('pb',r'Blocks for \(\lambda_2\)',r'\(\lambda_2\) の細胞',0,6,1,2,[['none','なし'],[r'\((1)\)',r'\((1)\)'],[r'\((2)\)',r'\((2)\)'],[r'\((1,1)\)',r'\((1,1)\)'],[r'\((3)\)',r'\((3)\)'],[r'\((2,1)\)',r'\((2,1)\)'],[r'\((1,1,1)\)',r'\((1,1,1)\)']]),c('on','Evaluate at','代入する行列',0,1,1,1,[[r'\(J\)',r'\(J\)'],[r'\(R\)',r'\(R\)']]),c('poly','Polynomial','多項式',0,2,1,1,[[r'\(\chi\)',r'\(\chi\)'],[r'\(m\)',r'\(m\)'],[r'\(m/(t-\lambda_1)\)',r'\(m/(t-\lambda_1)\)']])])])
