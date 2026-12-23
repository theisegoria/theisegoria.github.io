# Addition by hand: bilinear and quadratic forms, signature and Sylvester's law of inertia (exec'd by build.py). Lab 1 is 3D.
add_expansion('bilinear-forms','Bilinear and quadratic forms: signature and inertia','双線形形式と二次形式：符号数と慣性法則',r"""A bilinear form on a real vector space \(V\) is a function \(B(x,y)\) that is linear in each slot separately. In coordinates it is \(B(x,y)=x^{\mathsf T}Ay\) for a matrix \(A\), and when \(B\) is symmetric, \(B(x,y)=B(y,x)\), the matrix is symmetric and the form is determined by its quadratic form \(q(x)=B(x,x)\), through the polarization identity \(B(x,y)=\tfrac12\bigl(q(x+y)-q(x)-q(y)\bigr)\). The dot product is one example; others measure energy (\(\tfrac12\dot x^{\mathsf T}M\dot x\)), curvature (the Hessian of a function at a critical point), the spacetime interval \(c^2t^2-x^2-y^2-z^2\), or the norm form of a lattice.

The point of view that matters is how the matrix changes with the basis. If the columns of \(P\) are a new basis, the same form has the matrix \(P^{\mathsf T}AP\): congruence, not similarity \(P^{-1}AP\). Congruence changes the eigenvalues, but by the spectral theorem every real symmetric matrix can be brought to a diagonal form, and after rescaling the basis to \(\mathrm{diag}(1,\dots,1,-1,\dots,-1,0,\dots,0)\).

Sylvester's law of inertia says that the numbers \(n_+\), \(n_-\), \(n_0\) of each sign do not depend on how the diagonalization is done: the signature \((n_+,n_-,n_0)\) is the complete invariant of a real quadratic form, and it equals the sign count of the eigenvalues of any matrix of the form. The proof is a dimension count: if \(q\) is positive on a subspace of dimension \(r\) and not positive on one of dimension \(n-s\), the two meet only in \(0\), so \(r\le s\).

Positive definite forms (\(n_+=n\)) are exactly the inner products, and for them Gram–Schmidt produces orthonormal bases, the Cholesky factorization and Sylvester's criterion with leading minors. Indefinite forms have null vectors, \(q(x)=0\) with \(x\neq0\), and the geometry of the level sets \(q=c\) is decided by the signature alone: in three dimensions the ellipsoid is the signature \((3,0,0)\) at a level \(c>0\), the hyperboloids of one and two sheets are \((2,1,0)\) and \((1,2,0)\) at \(c>0\), and the cone is \((2,1,0)\) at \(c=0\).

The experiments draw the quadric surfaces as the eigenvalues change sign, diagonalize one form in a whole circle of bases to watch the sign count survive, and run Gram–Schmidt for a non-standard form, where the unit circle is an ellipse or a hyperbola and the process stops at a null vector.""",r"""実ベクトル空間 \(V\) 上の双線形形式とは、各変数について別々に線形な関数 \(B(x,y)\) のことです。座標では行列 \(A\) を使って \(B(x,y)=x^{\mathsf T}Ay\) と書け、\(B\) が対称、つまり \(B(x,y)=B(y,x)\) のとき行列は対称になり、形式は二次形式 \(q(x)=B(x,x)\) によって偏極恒等式 \(B(x,y)=\tfrac12\bigl(q(x+y)-q(x)-q(y)\bigr)\) を通して決まります。内積はその一例です。ほかにも、エネルギー \(\tfrac12\dot x^{\mathsf T}M\dot x\)、臨界点での関数のヘッセ行列による曲がり方、時空の間隔 \(c^2t^2-x^2-y^2-z^2\)、格子のノルム形式などを測ります。

大事なのは、基底を変えると行列がどう変わるかです。\(P\) の列を新しい基底にすると、同じ形式の行列は \(P^{\mathsf T}AP\) になります。これは相似 \(P^{-1}AP\) ではなく合同です。合同では固有値が変わりますが、スペクトル定理によって実対称行列はいつも対角化でき、基底の長さを調整すれば \(\mathrm{diag}(1,\dots,1,-1,\dots,-1,0,\dots,0)\) にできます。

シルベスターの慣性法則は、各符号の個数 \(n_+\)、\(n_-\)、\(n_0\) が対角化のしかたによらないことを述べます。符号数 \((n_+,n_-,n_0)\) は実二次形式の完全な不変量で、形式のどの行列についても固有値の符号の個数に等しくなります。証明は次元の数え上げです。\(q\) が次元 \(r\) の部分空間で正、次元 \(n-s\) の部分空間で正でないなら、二つは \(0\) でしか交わらないので \(r\le s\) です。

正定値の形式（\(n_+=n\)）はちょうど内積で、そこではグラム・シュミットの方法が正規直交基底、コレスキー分解、首座小行列式によるシルベスターの判定法を与えます。不定値の形式には零ベクトル、つまり \(x\neq0\) で \(q(x)=0\) となるベクトルがあり、等位集合 \(q=c\) の幾何は符号数だけで決まります。3 次元では、楕円面は符号数 \((3,0,0)\) の \(c>0\) の等位集合、一葉双曲面と二葉双曲面は \((2,1,0)\) と \((1,2,0)\) の \(c>0\) の等位集合、錐面は \((2,1,0)\) の \(c=0\) の等位集合です。

ここでの実験では、固有値の符号を変えながら二次曲面を描いたり、一つの形式を一周分の基底で対角化して符号の個数が保たれる様子を見たり、標準的でない形式でグラム・シュミットの方法を実行して、単位円が楕円や双曲線になり、零ベクトルで手順が止まる様子を確かめたりできます。""",'foundations','Vectors, matrices and determinants; eigenvalues and eigenvectors of symmetric matrices; change of basis; the dot product and orthogonal projection','ベクトル、行列と行列式、対称行列の固有値と固有ベクトル、基底変換、内積と直交射影','K. Conrad · Bilinear forms (expository notes, University of Connecticut)','https://kconrad.math.uconn.edu/blurbs/linmultialg/bilinearform.pdf',[
L('bf-quadrics','1. Quadric surfaces and the signs of the eigenvalues','1. 二次曲面と固有値の符号',
 r"""A quadratic form on \(\mathbb R^3\) can be written in an orthonormal basis of eigenvectors as \(q=\lambda_1x^2+\lambda_2y^2+\lambda_3z^2\), so its level set \(q(x)=c\) is a quadric surface whose principal axes are the eigenvectors. What kind of surface it is depends only on signs.

Try: Change the sign of one eigenvalue and watch the surface change type, then slide the plane \(z=h\) through it.

Multiplying the equation by \(-1\) changes nothing, so take \(c\ge0\). For \(c>0\): three positive eigenvalues give an ellipsoid with semi-axes \(\sqrt{c/\lambda_i}\); two positive and one negative, a hyperboloid of one sheet wrapped around the negative axis; one positive and two negative, a hyperboloid of two sheets along the positive axis; no positive eigenvalue, no real points at all.

A zero eigenvalue makes the surface a cylinder over a conic in the other two variables. For \(c=0\) the level set is the null cone: a cone for signature \((2,1,0)\) or \((1,2,0)\), and only the origin for a definite form. Both hyperboloids have that cone as their asymptotic cone, the one-sheeted one outside it and the two-sheeted one inside.

Positive rescalings of an eigenvalue only stretch the surface; crossing zero changes its type. Slice the surface by the plane \(z=h\) to see why: the slice is the conic \(\lambda_1x^2+\lambda_2y^2=c-\lambda_3h^2\), and as \(h\) moves the right side passes through zero exactly where the slice changes from an ellipse to nothing, or from one family of hyperbolas to the other.""",
 r"""\(\mathbb R^3\) 上の二次形式は、固有ベクトルからなる正規直交基底で \(q=\lambda_1x^2+\lambda_2y^2+\lambda_3z^2\) と書けるので、等位集合 \(q(x)=c\) は固有ベクトルを主軸とする二次曲面です。どんな曲面になるかは符号だけで決まります。

試す：固有値の一つの符号を変えて曲面の種類が変わる様子を見てから、平面 \(z=h\) を動かして切ってみてください。

方程式に \(-1\) を掛けても何も変わらないので、\(c\ge0\) とします。\(c>0\) のとき、固有値が三つとも正なら半軸 \(\sqrt{c/\lambda_i}\) の楕円面、正が二つで負が一つなら負の軸を囲む一葉双曲面、正が一つで負が二つなら正の軸に沿った二葉双曲面、正の固有値がなければ実の点は一つもありません。

固有値に 0 があると、曲面は残りの二変数の円錐曲線の上に立つ柱面になります。\(c=0\) では等位集合は零錐で、符号数 \((2,1,0)\) や \((1,2,0)\) なら錐面、定値の形式なら原点だけです。二つの双曲面はどちらもこの錐を漸近錐にもち、一葉双曲面はその外側に、二葉双曲面は内側にあります。

固有値に正の数を掛けても曲面は伸び縮みするだけで、0 を横切ると種類が変わります。理由は平面 \(z=h\) で切ると分かります。切り口は円錐曲線 \(\lambda_1x^2+\lambda_2y^2=c-\lambda_3h^2\) で、\(h\) を動かすと右辺はちょうど、切り口が楕円から空集合へ、あるいは一方の双曲線の族からもう一方へ変わるところで 0 を通ります。""",
 [('Quadric surface','二次曲面',r"q(x)=\lambda_1x^2+\lambda_2y^2+\lambda_3z^2=c"),
  ('Signature','符号数',r"(n_+,n_-,n_0)\ \text{of}\ (\lambda_i)"),
  ('Slice at height h','高さ h の切り口',r"z=h:\ \lambda_1x^2+\lambda_2y^2=c-\lambda_3h^2")],
 r"Take \(q=x^2+y^2-z^2\), signature \((2,1,0)\). The level \(q=1\) is a hyperboloid of one sheet: at height \(h\) the slice is the circle \(x^2+y^2=1+h^2\), never empty, narrowest at the waist \(h=0\). The level \(q=-1\) is a hyperboloid of two sheets: the slice \(x^2+y^2=h^2-1\) is empty for \(|h|<1\), so the surface falls into the sheets \(z\ge1\) and \(z\le-1\). The level \(q=0\) is the cone \(x^2+y^2=z^2\) between them.",
 r"\(q=x^2+y^2-z^2\)、符号数 \((2,1,0)\) を考えます。等位 \(q=1\) は一葉双曲面で、高さ \(h\) での切り口は円 \(x^2+y^2=1+h^2\) です。決して空にならず、くびれ \(h=0\) で最も細くなります。等位 \(q=-1\) は二葉双曲面で、切り口 \(x^2+y^2=h^2-1\) は \(|h|<1\) で空なので、曲面は \(z\ge1\) と \(z\le-1\) の二つの葉に分かれます。等位 \(q=0\) はその間にある錐面 \(x^2+y^2=z^2\) です。",
 r"The classification uses eigenvalues of a symmetric matrix in an orthonormal eigenbasis, which keeps lengths and angles, so the semi-axes are true lengths. In any other basis the matrix of the same form has different eigenvalues; only their signs are guaranteed to agree. The surfaces are drawn inside the ball \(|x|\le2.6\), where every unbounded one is cut off. A form with \(c\ne0\) and a zero eigenvalue is a cylinder only in the variables that appear; the absent one is free.",
 r"この分類では、長さと角度を保つ正規直交な固有基底での対称行列の固有値を使っているので、半軸は本当の長さです。ほかの基底では同じ形式の行列の固有値は変わり、一致が保証されるのは符号だけです。曲面は球 \(|x|\le2.6\) の中に描いていて、有界でない曲面はそこで切り取られています。\(c\ne0\) で固有値に 0 がある形式が柱面になるのは、現れる変数についてだけで、現れない変数は自由に動きます。",
 'Why can no change of basis turn the hyperboloid x^2 + y^2 - z^2 = 1 into an ellipsoid?','どんな基底変換でも双曲面 x^2 + y^2 - z^2 = 1 を楕円面に変えられないのはなぜですか？',
 r"A change of basis replaces the matrix by \(P^{\mathsf T}AP\), and by Sylvester's law the signature \((2,1,0)\) stays the same; an ellipsoid needs \((3,0,0)\). Concretely, \(q\) takes the value \(-1\) on the \(z\)-axis, and a linear change of variables carries that line to another line on which \(q\) is still negative, while on an ellipsoid's form it never is.",
 r"基底変換は行列を \(P^{\mathsf T}AP\) に置き換え、シルベスターの法則により符号数 \((2,1,0)\) は変わりません。楕円面には \((3,0,0)\) が必要です。具体的には、\(q\) は \(z\) 軸の上で \(-1\) になり、線形な変数変換はその直線を、やはり \(q\) が負になる直線へ移しますが、楕円面の形式は負になりません。",
 [p('l1',r'Eigenvalue \(\lambda_1\) (the \(x\)-axis)',r'固有値 \(\lambda_1\)（\(x\) 軸）',-2,2,.25,1),p('l2',r'Eigenvalue \(\lambda_2\) (the \(y\)-axis)',r'固有値 \(\lambda_2\)（\(y\) 軸）',-2,2,.25,.5),p('l3',r'Eigenvalue \(\lambda_3\) (the \(z\)-axis)',r'固有値 \(\lambda_3\)（\(z\) 軸）',-2,2,.25,-1),c('lev',r'Level \(c\)',r'等位 \(c\)',0,2,1,2,[[r'\(q=-1\)',r'\(q=-1\)'],[r'\(q=0\)',r'\(q=0\)'],[r'\(q=1\)',r'\(q=1\)']]),p('h',r'Slicing height \(h\)',r'切断の高さ \(h\)',-2,2,.05,.8)]),
L('bf-inertia','2. Sylvester\'s law of inertia: congruence keeps the signs','2. シルベスターの慣性法則：合同は符号を保つ',
 r"""A basis \(p_1,p_2\) diagonalizes the form exactly when \(B(p_1,p_2)=0\). For any \(p_1\) that is not a null vector there is such a partner: the line of vectors \(w\) with \(p_1^{\mathsf T}Aw=0\), which is the line perpendicular to \(Ap_1\), called the direction conjugate to \(p_1\).

Try: Turn \(p_1\) slowly across a null line and watch both diagonal entries pass through zero together.

In the basis \(P=[p_1\ p_2]\) the matrix is \(P^{\mathsf T}AP=\mathrm{diag}(q(p_1),q(p_2))\). So there are infinitely many diagonal forms of one quadratic form, one for each direction of \(p_1\) and each choice of lengths, and their entries are not the eigenvalues: congruence \(P^{\mathsf T}AP\) is not similarity \(P^{-1}AP\), and only an orthonormal \(P\) makes the two agree.

What survives is the number of positive, negative and zero entries. Turn \(p_1\) once around and watch the two entries \(q(u)\) and \(q(w)\) for unit vectors: they rise and fall, they can change sign only by passing through \(0\) together with the determinant \(\det[u\ w]\), which happens exactly when \(u\) crosses a null line, and there the basis collapses because a null vector is conjugate to itself.

The identity behind it is \(q(u)\,q(w)=\det A\,\det[u\ w]^2\): the sign of the product is the sign of \(\det A\) in every basis. Rescaling \(p_i\) by \(t\) multiplies the entry by \(t^2>0\), so every sign pattern that occurs is the signature.""",
 r"""基底 \(p_1,p_2\) が形式を対角化するのは、ちょうど \(B(p_1,p_2)=0\) のときです。\(p_1\) が零ベクトルでなければ、そのような相手は必ずあります。\(p_1^{\mathsf T}Aw=0\) となるベクトル \(w\) の直線、つまり \(Ap_1\) に垂直な直線で、\(p_1\) に共役な方向と呼ばれます。

試す：\(p_1\) をゆっくり回して零直線を横切らせ、二つの対角成分が同時に 0 を通る様子を見てください。

基底 \(P=[p_1\ p_2]\) では、行列は \(P^{\mathsf T}AP=\mathrm{diag}(q(p_1),q(p_2))\) になります。したがって一つの二次形式には、\(p_1\) の向きと長さの選び方ごとに無数の対角形があり、その成分は固有値ではありません。合同 \(P^{\mathsf T}AP\) は相似 \(P^{-1}AP\) とは違い、両者が一致するのは \(P\) が正規直交のときだけです。

変わらないのは、正、負、0 の成分の個数です。\(p_1\) を一周回して、単位ベクトルに対する二つの成分 \(q(u)\) と \(q(w)\) を見てください。上がったり下がったりしますが、符号が変わりうるのは行列式 \(\det[u\ w]\) とともに 0 を通るときだけで、それは \(u\) が零直線を横切るときにちょうど起こります。そこでは零ベクトルが自分自身と共役になるので、基底がつぶれます。

背後にある恒等式は \(q(u)\,q(w)=\det A\,\det[u\ w]^2\) で、積の符号はどの基底でも \(\det A\) の符号です。\(p_i\) を \(t\) 倍すると成分は \(t^2>0\) 倍になるので、現れる符号の並びはいつも符号数です。""",
 [('Matrix in a new basis','新しい基底での行列',r"P^{\mathsf T}AP=\begin{pmatrix}q(p_1)&B(p_1,p_2)\\B(p_1,p_2)&q(p_2)\end{pmatrix}"),
  ('Conjugate directions','共役な方向',r"\begin{aligned}&p_2\perp Ap_1\\&\quad\Rightarrow P^{\mathsf T}AP=\mathrm{diag}\bigl(q(p_1),q(p_2)\bigr)\end{aligned}"),
  ('Sign of the product','積の符号',r"q(u)\,q(w)=\det A\,\det[u\ w]^2")],
 r"Let \(A=\begin{pmatrix}1&2\\2&1\end{pmatrix}\), with eigenvalues \(3\) and \(-1\). Take \(p_1=(1,0)\); then \(Ap_1=(1,2)\) and the conjugate direction is \(p_2=(-2,1)\). Now \(q(p_1)=1\) and \(q(p_2)=4-8+1=-3\), so \(P^{\mathsf T}AP=\mathrm{diag}(1,-3)\): neither entry is an eigenvalue, but there is one of each sign. Indeed \(1\cdot(-3)=\det A\cdot(\det P)^2=(-3)\cdot1\). Completing the square gives the same count: \(x^2+4xy+y^2=(x+2y)^2-3y^2\).",
 r"\(A=\begin{pmatrix}1&2\\2&1\end{pmatrix}\) とします。固有値は \(3\) と \(-1\) です。\(p_1=(1,0)\) をとると \(Ap_1=(1,2)\) なので、共役な方向は \(p_2=(-2,1)\) です。\(q(p_1)=1\)、\(q(p_2)=4-8+1=-3\) なので \(P^{\mathsf T}AP=\mathrm{diag}(1,-3)\) となります。どちらの成分も固有値ではありませんが、正と負が一つずつです。実際 \(1\cdot(-3)=\det A\cdot(\det P)^2=(-3)\cdot1\) です。平方完成でも同じ個数が得られます：\(x^2+4xy+y^2=(x+2y)^2-3y^2\)。",
 r"The law is about real forms and real bases. Over \(\mathbb C\) every non-degenerate form can be brought to \(\sum z_i^2\), so there is no signature; over \(\mathbb Q\) far more than the signature is needed to tell forms apart. The sign of the determinant is invariant, but its size is not, since \((\det P)^2\) can be anything positive. A degenerate form has a zero entry in every diagonalization, and the null lines then merge into its kernel.",
 r"この法則は実数の形式と実数の基底についてのものです。\(\mathbb C\) 上では非退化な形式はすべて \(\sum z_i^2\) にでき、符号数はありません。\(\mathbb Q\) 上では、形式を区別するのに符号数よりずっと多くの情報が必要です。行列式の符号は不変ですが、\((\det P)^2\) は任意の正の数になりうるので、大きさは不変ではありません。退化した形式はどの対角化でも 0 の成分をもち、そのとき零直線は核に重なります。",
 'Why are the diagonal entries in different diagonalizations not the eigenvalues?','いろいろな対角化の対角成分が固有値でないのはなぜですか？',
 r"Because a change of basis acts on a form by \(P^{\mathsf T}AP\), not \(P^{-1}AP\). Eigenvalues are invariants of similarity. The two coincide only when \(P^{\mathsf T}=P^{-1}\), that is for an orthonormal basis, and then the spectral theorem gives the eigenvalues on the diagonal; any other diagonalizing basis changes the sizes and keeps only the signs.",
 r"基底変換は形式に \(P^{-1}AP\) ではなく \(P^{\mathsf T}AP\) で作用するからです。固有値は相似の不変量です。二つが一致するのは \(P^{\mathsf T}=P^{-1}\)、つまり正規直交基底のときだけで、そのときスペクトル定理により対角に固有値が並びます。それ以外の対角化する基底では大きさが変わり、符号だけが保たれます。",
 [p('a',r'Entry \(a\) of \(A\)',r'\(A\) の成分 \(a\)',-2,2,.1,1),p('b',r'Entry \(b\) of \(A\)',r'\(A\) の成分 \(b\)',-2,2,.1,.8),p('c',r'Entry \(c\) of \(A\)',r'\(A\) の成分 \(c\)',-2,2,.1,-.6),p('th',r'Direction \(\theta\) of \(p_1\) (degrees)',r'\(p_1\) の向き \(\theta\)（度）',0,359,1,20),p('s1',r'Length of \(p_1\)',r'\(p_1\) の長さ',.2,2.2,.05,1.4),p('s2',r'Coordinate of \(p_2\) on the conjugate line',r'共役な直線上の \(p_2\) の座標',-2,2,.05,1.2)]),
L('bf-gram-schmidt','3. Gram–Schmidt for another inner product, and where it breaks','3. 別の内積でのグラム・シュミット法と、それが破綻するところ',
 r"""Any positive definite symmetric \(A\) defines an inner product \(\langle x,y\rangle=x^{\mathsf T}Ay\), with lengths \(\|x\|=\sqrt{q(x)}\) whose unit circle is the ellipse \(q=1\). Gram–Schmidt works word for word: \(e_1=v_1/\|v_1\|\), then \(w_2=v_2-\langle v_2,e_1\rangle e_1\), then \(e_2=w_2/\|w_2\|\).

Try: Move \(v_1\) and \(v_2\), then choose an indefinite form and bring \(v_1\) close to a null vector.

The picture explains each step. The vector \(e_1\) is \(v_1\) pulled or pushed radially onto the ellipse. The vector \(e_2\) is not perpendicular to \(e_1\) in the ordinary sense; it points along the tangent to the ellipse at \(e_1\), because the tangent at \(x\) to \(q=1\) is the kernel of \(B(x,\cdot)\). So \(e_1,e_2\) are conjugate semi-diameters, the tangents at \(\pm e_1\) and \(\pm e_2\) frame a parallelogram with corners \(\pm e_1\pm e_2\), and the area \(|\det[e_1\ e_2]|=1/\sqrt{\det A}\) is the same for every starting pair (Apollonius).

In the coordinates of the new basis the ellipse becomes the unit circle, \(v_1\) lies on the first axis and \(v_2\) has coordinates \((r_{12},r_{22})\): the Gram matrix factors as \(G=R^{\mathsf T}R\), the Cholesky factorization. For an indefinite form the same steps can be run, normalizing to \(q=\pm1\), and the unit circle becomes a pair of hyperbolas. Everything survives except at null vectors: when \(q(v_1)=0\) or \(q(w_2)=0\) there is nothing to divide by.""",
 r"""正定値な対称行列 \(A\) はどれも内積 \(\langle x,y\rangle=x^{\mathsf T}Ay\) を定め、その長さ \(\|x\|=\sqrt{q(x)}\) の単位円は楕円 \(q=1\) です。グラム・シュミットの方法はそのまま使えます。\(e_1=v_1/\|v_1\|\)、次に \(w_2=v_2-\langle v_2,e_1\rangle e_1\)、そして \(e_2=w_2/\|w_2\|\) です。

試す：\(v_1\) と \(v_2\) を動かしてから、不定値の形式を選び、\(v_1\) を零ベクトルに近づけてください。

図を見ると各段階の意味が分かります。\(e_1\) は \(v_1\) を半径方向に伸び縮みさせて楕円の上にのせたものです。\(e_2\) は普通の意味で \(e_1\) に垂直ではなく、\(e_1\) での楕円の接線の向きを向きます。\(q=1\) の点 \(x\) での接線は \(B(x,\cdot)\) の核だからです。したがって \(e_1,e_2\) は共役半径で、\(\pm e_1\) と \(\pm e_2\) での接線は頂点 \(\pm e_1\pm e_2\) の平行四辺形をつくり、面積 \(|\det[e_1\ e_2]|=1/\sqrt{\det A}\) はどの出発点の組でも同じです（アポロニウスの定理）。

新しい基底の座標では楕円は単位円になり、\(v_1\) は第 1 軸の上に、\(v_2\) は座標 \((r_{12},r_{22})\) になります。グラム行列は \(G=R^{\mathsf T}R\) と分解され、これがコレスキー分解です。不定値の形式でも、\(q=\pm1\) に正規化すれば同じ手順を実行でき、単位円は二組の双曲線になります。すべてがそのまま成り立ちますが、零ベクトルでは例外です。\(q(v_1)=0\) や \(q(w_2)=0\) のときは割る数がありません。""",
 [('Gram–Schmidt steps','グラム・シュミットの手順',r"\begin{aligned}e_1&=\frac{v_1}{\sqrt{|q(v_1)|}}\\w_2&=v_2-\varepsilon_1B(v_2,e_1)\,e_1\\e_2&=\frac{w_2}{\sqrt{|q(w_2)|}}\end{aligned}"),
  ('Factored Gram matrix','グラム行列の分解',r"G=R^{\mathsf T}\,\mathrm{diag}(\varepsilon_1,\varepsilon_2)\,R"),
  ('Constant area','一定の面積',r"|\det[e_1\ e_2]|=\frac1{\sqrt{|\det A|}}")],
 r"Let \(A=\begin{pmatrix}2&1\\1&2\end{pmatrix}\), \(v_1=(1,0)\), \(v_2=(0,1)\). Then \(\|v_1\|^2=2\), so \(e_1=(1,0)/\sqrt2\). Next \(\langle v_2,e_1\rangle=1/\sqrt2\) and \(w_2=(0,1)-\tfrac12(1,0)=(-\tfrac12,1)\), with \(q(w_2)=\tfrac12-1+2=\tfrac32\), so \(e_2=(-\tfrac12,1)\sqrt{2/3}\). The ordinary dot product \(e_1\cdot e_2\) is negative, yet \(\langle e_1,e_2\rangle=0\), and \(|\det[e_1\ e_2]|=\tfrac1{\sqrt2}\sqrt{\tfrac23}=\tfrac1{\sqrt3}=1/\sqrt{\det A}\).",
 r"\(A=\begin{pmatrix}2&1\\1&2\end{pmatrix}\)、\(v_1=(1,0)\)、\(v_2=(0,1)\) とします。\(\|v_1\|^2=2\) なので \(e_1=(1,0)/\sqrt2\) です。次に \(\langle v_2,e_1\rangle=1/\sqrt2\) で、\(w_2=(0,1)-\tfrac12(1,0)=(-\tfrac12,1)\)、\(q(w_2)=\tfrac12-1+2=\tfrac32\) なので \(e_2=(-\tfrac12,1)\sqrt{2/3}\) です。普通の内積 \(e_1\cdot e_2\) は負ですが \(\langle e_1,e_2\rangle=0\) で、\(|\det[e_1\ e_2]|=\tfrac1{\sqrt2}\sqrt{\tfrac23}=\tfrac1{\sqrt3}=1/\sqrt{\det A}\) です。",
 r"For a positive definite form Gram–Schmidt never fails on independent vectors. For an indefinite form it fails on null vectors even when the vectors are independent, and the order matters: \((1,1),(1,0)\) fails for \(x^2-y^2\) at the first step, \((1,0),(1,1)\) does not. The resulting basis is orthonormal for \(B\), not for the dot product, so its vectors are generally neither perpendicular nor of Euclidean length \(1\).",
 r"正定値の形式なら、一次独立なベクトルでグラム・シュミットの方法が破綻することはありません。不定値の形式では、一次独立でも零ベクトルで破綻し、順番も効きます。\(x^2-y^2\) では \((1,1),(1,0)\) は最初の段階で破綻しますが、\((1,0),(1,1)\) は破綻しません。得られる基底は \(B\) について正規直交なのであって普通の内積についてではないので、一般にはベクトルは垂直でもなく、ユークリッドの長さも \(1\) ではありません。",
 'For the Minkowski form x^2 - y^2, why does Gram-Schmidt fail on v1 = (1, 1)?','ミンコフスキー形式 x^2 - y^2 で、v1 = (1, 1) からグラム・シュミットの方法が破綻するのはなぜですか？',
 r"Because \(q(1,1)=1-1=0\): \(v_1\) is a null (light-like) vector, so it has no multiple with \(q=\pm1\) and the first step would divide by \(0\). Worse, the vectors \(B\)-orthogonal to \((1,1)\) are its own multiples, so no orthonormal basis can contain its direction at all.",
 r"\(q(1,1)=1-1=0\) だからです。\(v_1\) は零（光的）ベクトルなので、何倍しても \(q=\pm1\) にならず、最初の段階で \(0\) で割ることになります。さらに、\((1,1)\) と \(B\) 直交するベクトルはそれ自身の定数倍だけなので、その方向を含む正規直交基底はそもそも存在しません。",
 [p('a',r'Entry \(a\) of \(A\)',r'\(A\) の成分 \(a\)',-2,2,.1,1.6),p('b',r'Entry \(b\) of \(A\)',r'\(A\) の成分 \(b\)',-2,2,.1,.6),p('c',r'Entry \(c\) of \(A\)',r'\(A\) の成分 \(c\)',-2,2,.1,.7),p('v1x',r'\(v_1\), \(x\)',r'\(v_1\) の \(x\)',-2.4,2.4,.05,1.6),p('v1y',r'\(v_1\), \(y\)',r'\(v_1\) の \(y\)',-2.4,2.4,.05,.4),p('v2x',r'\(v_2\), \(x\)',r'\(v_2\) の \(x\)',-2.4,2.4,.05,.3),p('v2y',r'\(v_2\), \(y\)',r'\(v_2\) の \(y\)',-2.4,2.4,.05,1.5)])])
