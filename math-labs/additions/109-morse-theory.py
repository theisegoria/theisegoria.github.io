# Addition by hand: Morse theory (exec'd by build.py). Lab 1 is 3D.
add_expansion('morse-theory','Morse theory: reading a shape from its heights','モース理論：高さから図形を読む',r"""Morse theory recovers the topology of a manifold from the critical points of a single function on it. Let \(M\) be a smooth manifold and \(f:M\to\mathbb R\) a smooth function. A point \(p\) is critical when \(df_p=0\); it is nondegenerate when the Hessian, the matrix of second derivatives \(\bigl(\partial^2 f/\partial x_i\partial x_j\bigr)(p)\) in any coordinates, is invertible, and then its index \(\lambda(p)\) is the number of negative eigenvalues, the number of independent directions in which \(f\) goes down. A function all of whose critical points are nondegenerate is a Morse function.

The Morse lemma says that near such a point there are coordinates in which \(f=f(p)-x_1^2-\dots-x_\lambda^2+x_{\lambda+1}^2+\dots+x_n^2\): a nondegenerate critical point looks exactly like a quadratic form, and the index is all that distinguishes one from another. Morse functions are everywhere: on any compact manifold they are dense among smooth functions, and the height on an embedded surface is Morse for almost every direction.

The two basic theorems describe the sublevel sets \(M^c=\{f\le c\}\) as \(c\) rises. If \(f^{-1}[a,b]\) is compact and contains no critical point, then \(M^a\) and \(M^b\) are diffeomorphic: the gradient flow pushes one onto the other, and nothing happens to the topology. If the level \(c\) contains exactly one critical point, of index \(\lambda\), then \(M^{c+\varepsilon}\) is \(M^{c-\varepsilon}\) with a \(\lambda\)-handle \(D^\lambda\times D^{n-\lambda}\) attached, so up to homotopy one \(\lambda\)-cell is added.

A closed manifold is therefore built from cells, one for each critical point, and counting gives \(\chi(M)=\sum_p(-1)^{\lambda(p)}\) and the Morse inequalities \(n_k\ge b_k\), where \(n_k\) is the number of critical points of index \(k\) and \(b_k\) the \(k\)-th Betti number. Counting gradient flow lines between critical points of neighboring index refines this into a chain complex, the Morse complex, whose homology is the homology of \(M\).

The experiments raise water around a tilted torus and watch the handles attach, classify the critical points of a landscape you shape by hand and watch them be born and die in pairs, and build the Morse complex of the torus from its flow lines.""",r"""モース理論は、多様体の上のただ一つの関数の臨界点から、その多様体の位相を復元する理論です。\(M\) を滑らかな多様体、\(f:M\to\mathbb R\) を滑らかな関数とします。\(df_p=0\) となる点 \(p\) を臨界点といいます。ヘッセ行列、つまり座標での 2 階微分の行列 \(\bigl(\partial^2 f/\partial x_i\partial x_j\bigr)(p)\) が正則なとき、臨界点は非退化であるといい、そのとき負の固有値の個数、つまり \(f\) が減っていく独立な方向の数を指数 \(\lambda(p)\) と呼びます。臨界点がすべて非退化な関数がモース関数です。

モースの補題によれば、そのような点の近くには \(f=f(p)-x_1^2-\dots-x_\lambda^2+x_{\lambda+1}^2+\dots+x_n^2\) となる座標がとれます。非退化な臨界点は 2 次形式とまったく同じ形をしていて、臨界点どうしを区別するのは指数だけです。モース関数はいたるところにあります。コンパクト多様体の上では滑らかな関数の中で稠密で、埋め込まれた曲面の高さ関数は、ほとんどすべての方向についてモース関数です。

二つの基本定理は、\(c\) を上げていくときの劣位集合 \(M^c=\{f\le c\}\) を記述します。\(f^{-1}[a,b]\) がコンパクトで臨界点を含まなければ、\(M^a\) と \(M^b\) は微分同相です。勾配流が一方を他方へ押し流し、位相には何も起こりません。レベル \(c\) が指数 \(\lambda\) の臨界点をちょうど一つ含むなら、\(M^{c+\varepsilon}\) は \(M^{c-\varepsilon}\) に \(\lambda\) ハンドル \(D^\lambda\times D^{n-\lambda}\) を付けたもので、ホモトピーで見ると \(\lambda\) 胞体が一つ加わります。

したがって閉多様体は、臨界点一つにつき一つの胞体から組み立てられ、数え上げると \(\chi(M)=\sum_p(-1)^{\lambda(p)}\) と、モースの不等式 \(n_k\ge b_k\) が得られます。ここで \(n_k\) は指数 \(k\) の臨界点の個数、\(b_k\) は \(k\) 次のベッチ数です。指数が一つ違う臨界点のあいだの勾配流線を数えると、これがさらに鎖複体、モース複体に精密化され、そのホモロジーは \(M\) のホモロジーに一致します。

ここでの実験では、傾けたトーラスのまわりに水を満たしてハンドルが付く様子を見たり、自分の手で形を変えられる地形の臨界点を分類して、それらが対になって生まれ消える様子を見たり、トーラスのモース複体を流線から組み立てたりできます。""",'geometry','Multivariable calculus (gradient, Hessian, Taylor expansion), eigenvalues of symmetric matrices, surfaces and their Euler characteristic, the idea of homology and Betti numbers','多変数の微積分（勾配、ヘッセ行列、テイラー展開）、対称行列の固有値、曲面とそのオイラー標数、ホモロジーとベッチ数の考え方','J. Milnor · Morse Theory (Annals of Mathematics Studies 51), scan in the A. Ranicki archive, University of Edinburgh','https://www.maths.ed.ac.uk/~v1ranick/papers/milnmors.pdf',[
L('morse-torus-sublevel','1. Raising the water on a torus','1. トーラスに水を満たす',
 r"""The classic first example is a torus standing on end, with \(f\) its height. Fill it with water to level \(c\): the wet part is the sublevel set \(M^c\). Below the lowest point it is empty.

Try: Drag the water level, tilt the torus, and watch the Betti numbers counted on a triangulation change only at the critical levels.

At the minimum, index 0, a disc appears. It grows without changing its shape until the water reaches the bottom of the hole, a saddle of index 1, where a strip is glued on along its two ends and the disc becomes an annulus. At the top of the hole, the second saddle, another strip joins the two boundary circles and leaves a torus with one hole. At the maximum, index 2, a cap closes it. Four handles of index \(0,1,1,2\), and \(\chi=1-2+1=0\).

Now tilt the torus. Its height in the coordinates \((u,v)\) of the tube is \(f=(R+r\cos v)\sin u\sin\beta+r\sin v\cos\beta\), where \(\beta\) is the angle between the axis and the vertical. For every \(\beta>0\) there are still exactly four critical points, at heights \(\pm R\sin\beta\pm r\), all nondegenerate, and the handles attach in the same order. At \(\beta=0\) the torus lies flat, the critical points spread out into two circles, and \(f\) is no longer Morse.""",
 r"""最初の例として定番なのは、立てて置いたトーラスとその高さ \(f\) です。水位 \(c\) まで水を入れると、濡れた部分が劣位集合 \(M^c\) です。最も低い点より下では空です。

試す：水位を動かし、トーラスを傾けて、三角形分割の上で数えたベッチ数が臨界レベルでだけ変わる様子を見てください。

指数 0 の極小点で円板が現れます。円板は形を変えずに広がり、水が穴の下端、指数 1 の鞍点に届くと、両端で貼り付く帯が付いて円板は円環になります。穴の上端、二つ目の鞍点では、もう一本の帯が二つの境界円をつなぎ、穴が一つ開いたトーラスが残ります。指数 2 の極大点でふたがされて閉じます。指数 \(0,1,1,2\) のハンドルが四つで、\(\chi=1-2+1=0\) です。

次にトーラスを傾けてみましょう。管の座標 \((u,v)\) で高さは \(f=(R+r\cos v)\sin u\sin\beta+r\sin v\cos\beta\) と書けます。\(\beta\) は軸と鉛直方向のなす角です。\(\beta>0\) ならどの角でも臨界点はちょうど 4 個で、高さは \(\pm R\sin\beta\pm r\)、どれも非退化で、ハンドルは同じ順序で付きます。\(\beta=0\) ではトーラスは寝ていて、臨界点は 2 本の円周に広がり、\(f\) はもはやモース関数ではありません。""",
 [('Wet part','濡れた部分',r"M^c=\{p\in M:\ f(p)\le c\}"),
  ('Between critical levels','臨界レベルの間',r"\begin{aligned}&M^b\cong M^a\\&\text{if}\ f^{-1}[a,b]\ \text{has no critical point}\end{aligned}"),
  ('At a critical level','臨界レベルで',r"M^{c+\varepsilon}\simeq M^{c-\varepsilon}\cup e^{\lambda}"),
  ('Height on the torus','トーラスの高さ',r"\begin{aligned}f(u,v)={}&(R+r\cos v)\sin u\,\sin\beta\\&{}+r\sin v\cos\beta\end{aligned}"),
  ('Critical points','臨界点',r"\begin{aligned}f(p_{s,\epsilon})&=sR\sin\beta+\epsilon r\\\lambda&=[s>0]+[\epsilon>0]\end{aligned}")],
 r"Take \(R=2\), \(r=0.8\) upright (\(\beta=90^\circ\)). The critical heights are \(\mp2.8\) and \(\mp1.2\). At \(c=0.5\) the water has passed the minimum and the lower saddle: \(M^c\) is an annulus with \((b_0,b_1,b_2)=(1,1,0)\) and \(\chi=1-1=0\). Tilt to \(\beta=30^\circ\): \(R\sin\beta=1\), so the critical heights become \(-1.8,-0.2,0.2,1.8\). The two saddles meet at height 0 when \(\sin\beta=r/R=0.4\), \(\beta\approx23.6^\circ\); below that angle they pass each other. At the maximum, \(u=\pi/2\) and \((\cos v,\sin v)=(\sin\beta,\cos\beta)\), the Hessian is \(\operatorname{diag}\bigl(-\sin\beta\,(R+r\sin\beta),\,-r\bigr)\): two negative eigenvalues, index 2, and its determinant tends to 0 as \(\beta\to0\).",
 r"\(R=2\)、\(r=0.8\) のトーラスを立てて置きます（\(\beta=90^\circ\)）。臨界点の高さは \(\mp2.8\) と \(\mp1.2\) です。\(c=0.5\) では水は極小点と低いほうの鞍点を越えていて、\(M^c\) は円環、\((b_0,b_1,b_2)=(1,1,0)\)、\(\chi=1-1=0\) です。\(\beta=30^\circ\) に傾けると \(R\sin\beta=1\) なので、臨界点の高さは \(-1.8,-0.2,0.2,1.8\) になります。二つの鞍点は \(\sin\beta=r/R=0.4\)、つまり \(\beta\approx23.6^\circ\) で高さ 0 に並び、それより小さい角ではすれ違います。極大点 \(u=\pi/2\)、\((\cos v,\sin v)=(\sin\beta,\cos\beta)\) ではヘッセ行列は \(\operatorname{diag}\bigl(-\sin\beta\,(R+r\sin\beta),\,-r\bigr)\) です。負の固有値が二つで指数 2、その行列式は \(\beta\to0\) で 0 に近づきます。",
 r"The handle theorem is a statement up to diffeomorphism or homotopy: the sublevel set between two critical levels is not literally the same set, it only deforms onto it along the gradient flow. Two critical points at the same height are allowed in a Morse function; only degeneracy is forbidden. The Betti numbers in the figure are counted on a triangulation of the torus, each vertex, edge and triangle entering at the height of its highest vertex, so within about one grid step of a critical level they can lag behind the exact values; between levels they are exact. The torus is drawn to scale.",
 r"ハンドルの定理は微分同相、あるいはホモトピーの意味での主張です。二つの臨界レベルのあいだの劣位集合は文字どおり同じ集合ではなく、勾配流に沿ってそこへ変形できるだけです。二つの臨界点が同じ高さにあることは、モース関数でも許されます。禁じられているのは退化だけです。図のベッチ数は、トーラスの三角形分割の上で、頂点、辺、三角形をそれぞれの最も高い頂点の高さで加えていって数えているので、臨界レベルから格子一つ分ほどの範囲では正しい値より遅れることがあります。レベルのあいだでは正確です。トーラスの寸法は正確です。",
 'Why does the wet part of the upright torus turn from a disc into an annulus at the bottom of the hole?','立てたトーラスの濡れた部分が、穴の下端で円板から円環に変わるのはなぜですか？',
 r"The bottom of the hole is a critical point of index 1. Passing it attaches a 1-handle, a strip \(D^1\times D^1\) glued to the boundary of the disc along its two ends, and a disc with such a strip is an annulus.",
 r"穴の下端は指数 1 の臨界点です。そこを越えると 1 ハンドル、つまり両端で円板の境界に貼り付く帯 \(D^1\times D^1\) が付き、そのような帯の付いた円板は円環です。",
 [p('c',r'Water level \(c\)',r'水位 \(c\)',-3.6,3.6,0.01,0.5),p('tilt',r'Tilt \(\beta\) (°)',r'傾き \(\beta\)（°）',0,90,1,90),p('rr',r'Tube radius \(r\)',r'管の半径 \(r\)',0.4,1.4,0.05,0.8)]),
L('morse-landscape','2. Critical points of a landscape','2. 地形の臨界点',
 r"""On a surface the index of a nondegenerate critical point is read off the Hessian \(H\): \(\det H<0\) is a saddle (index 1), \(\det H>0\) with positive trace a minimum (index 0), with negative trace a maximum (index 2), and \(\det H=0\) is degenerate.

Try: Drag the hills and pits, and every extra peak brings a pass with it.

Here the surface is a disc \(D\) of radius 4, and the landscape is a bowl \(k|p|^2\) with hills and pits added, \(f=k|p|^2+\sum_i a_ie^{-|p-c_i|^2/2s^2}\). The bowl makes the gradient point outward all along the boundary, and that is enough to fix the count: whatever the hills do, \(\#\min-\#\text{saddle}+\#\max=\chi(D)=1\).

The level sets show where the topology changes: an ordinary contour is a smooth curve, but the contour through a saddle pinches into a figure eight. Below each level \(c\), the Euler characteristic of the wet region \(\{f\le c\}\) equals the alternating count of the critical points below \(c\), and the second panel checks it against a count on a grid.

Change the height \(a_1\) of the first hill through zero, or press the button to sweep it: critical points are never created or destroyed one at a time, but in pairs, a saddle with an extremum, passing through the degenerate cusp \(x^3+y^2\).""",
 r"""曲面の上では、非退化な臨界点の指数はヘッセ行列 \(H\) から読み取れます。\(\det H<0\) なら鞍点（指数 1）、\(\det H>0\) で跡が正なら極小点（指数 0）、跡が負なら極大点（指数 2）、そして \(\det H=0\) なら退化しています。

試す：山や窪地をドラッグしてみてください。山が一つ増えるたびに峠も一つ増えます。

ここでの曲面は半径 4 の円板 \(D\) で、地形はお椀 \(k|p|^2\) に山と窪地を加えた \(f=k|p|^2+\sum_i a_ie^{-|p-c_i|^2/2s^2}\) です。お椀のおかげで勾配は境界全体で外向きになり、それだけで個数が決まります。山がどうなっていても \(\#\min-\#\text{saddle}+\#\max=\chi(D)=1\) です。

等位線は位相が変わる場所を示します。普通の等高線は滑らかな曲線ですが、鞍点を通る等高線はくびれて 8 の字になります。各水位 \(c\) で、濡れた部分 \(\{f\le c\}\) のオイラー標数は \(c\) より下の臨界点の交代和に等しく、右の図はそれを格子の上での数え上げと照らし合わせます。

一つ目の山の高さ \(a_1\) を 0 をまたいで変えるか、ボタンを押して動かしてみてください。臨界点は一つずつ生まれたり消えたりはせず、鞍点と極値の対になって、退化した尖点 \(x^3+y^2\) を通って生まれ、消えます。""",
 [('Critical point','臨界点',r"\nabla f(p)=0"),
  ('Hessian','ヘッセ行列',r"H_f(p)=\begin{pmatrix}f_{xx}&f_{xy}\\ f_{xy}&f_{yy}\end{pmatrix}"),
  ('Index','指数',r"\begin{aligned}&\lambda(p)\\&\quad=\#\{\text{negative eigenvalues of }H_f(p)\}\end{aligned}"),
  ('Fixed count','変わらない個数',r"\#\min{}-\#\text{saddle}+\#\max{}=\chi(D)=1"),
  ('Euler characteristic','オイラー標数',r"\chi\bigl(\{f\le c\}\bigr)=\sum_{f(p)\le c}(-1)^{\lambda(p)}"),
  ('Birth of a pair','対の誕生',r"f_t=x^3-tx+y^2")],
 r"Take \(f=(x^2-1)^2+y^2\). Then \(f_x=4x(x^2-1)\) and \(f_y=2y\) vanish at \((0,0)\) and \((\pm1,0)\). The Hessian is \(\operatorname{diag}(12x^2-4,\,2)\): at the origin \(\det H=-8<0\), a saddle with \(f=1\); at \((\pm1,0)\) \(\det H=16>0\) with positive trace, two minima with \(f=0\). The count is \(2-1+0=1\). At \(c=0.5\) the region \(\{f\le c\}\) is two separate discs, \(\chi=2\), matching the two minima below \(0.5\); at \(c=2\) the saddle has joined them into one disc, \(\chi=2-1=1\). For the birth-death family \(f_t=x^3-tx+y^2\) with \(t>0\), the critical points are \((\pm\sqrt{t/3},0)\), a minimum and a saddle \(2\sqrt{t/3}\) apart, which merge at \(t=0\) and disappear for \(t<0\).",
 r"\(f=(x^2-1)^2+y^2\) とします。\(f_x=4x(x^2-1)\) と \(f_y=2y\) は \((0,0)\) と \((\pm1,0)\) で 0 になります。ヘッセ行列は \(\operatorname{diag}(12x^2-4,\,2)\) です。原点では \(\det H=-8<0\) で、\(f=1\) の鞍点です。\((\pm1,0)\) では \(\det H=16>0\) で跡も正なので、\(f=0\) の極小点が二つです。個数は \(2-1+0=1\) です。\(c=0.5\) では \(\{f\le c\}\) は離れた二つの円板で \(\chi=2\)、\(0.5\) より下の二つの極小点に一致します。\(c=2\) では鞍点が二つをつないで一つの円板になり、\(\chi=2-1=1\) です。生成消滅の族 \(f_t=x^3-tx+y^2\) では、\(t>0\) のとき臨界点は \((\pm\sqrt{t/3},0)\) で、極小点と鞍点が \(2\sqrt{t/3}\) だけ離れています。二つは \(t=0\) で合体し、\(t<0\) では消えます。",
 r"The count \(\#\min-\#\text{saddle}+\#\max=1\) needs the boundary condition: on a disc where the gradient points inward somewhere, the boundary itself contributes. Critical points are found by Newton's method from a grid of starting points, so two of them closer than about \(10^{-5}\) would be reported as one; near a birth or death the pair is nearly degenerate and the readout warns. The grid count of \(b_0\) and \(b_1\) uses a square grid of spacing about \(0.07\), so it can lag at a critical level by about one grid step.",
 r"\(\#\min-\#\text{saddle}+\#\max=1\) という数え方には境界条件が必要です。勾配がどこかで内向きになる円板では、境界自身が寄与します。臨界点は格子状に並べた出発点からニュートン法で求めているので、約 \(10^{-5}\) より近い二つの臨界点は一つとして表示されます。生成や消滅の近くでは対はほとんど退化していて、読み出しが警告を出します。\(b_0\) と \(b_1\) の格子での数え上げは間隔約 \(0.07\) の正方格子を使うので、臨界レベルでは格子一つ分ほど遅れることがあります。",
 'A landscape on a disc, with the gradient pointing outward on the boundary, has 3 minima and 1 maximum. How many saddles does it have?','境界で勾配が外向きの円板上の地形に、極小点が 3 個、極大点が 1 個あります。鞍点はいくつありますか？',
 r"Three. The alternating count is the Euler characteristic of the disc, \(3-s+1=1\), so \(s=3\): each pit beyond the first needs a pass to drain into, and the hill needs one more.",
 r"3 個です。交代和は円板のオイラー標数なので \(3-s+1=1\)、つまり \(s=3\) です。最初の窪地以外の窪地にはそれぞれ水があふれ出る峠が必要で、山にもう一つ必要です。",
 [c('preset','Landscape','地形',0,2,1,0,[['Two hills, two pits','二つの山と二つの窪地'],['Ring of hills','丘の環'],['Pass between basins','盆地のあいだの峠']]),p('amp',r'Height of hill 1, \(a_1\)',r'山 1 の高さ \(a_1\)',-1.5,1.5,0.05,1.3),p('lev',r'Level \(c\)',r'水位 \(c\)',-1.6,2.6,0.02,-0.4)]),
L('morse-complex','3. Gradient flow and the Morse complex','3. 勾配流とモース複体',
 r"""Counting critical points gives inequalities; counting the flow lines between them gives the homology itself. Let the gradient flow of \(-f\) run downhill. A flow line leaving a saddle goes down to a minimum, and a flow line arriving at a saddle comes down from a maximum.

Try: Raise the bump and move it about, and watch an extra maximum and saddle appear while the homology stays the same.

On a surface, for a function whose descending and ascending manifolds meet transversally (the Morse–Smale condition, which here means no flow line runs from saddle to saddle), the number of flow lines from a critical point of index \(k\) to one of index \(k-1\) is finite. Take \(C_k\) to be the vector space over \(\mathbb Z_2\) with one basis vector for each critical point of index \(k\), and define \(\partial p=\sum_q n(p,q)\,q\), with \(n(p,q)\) the number of flow lines from \(p\) to \(q\) taken mod 2. Then \(\partial\circ\partial=0\), and the homology of this Morse complex is the homology of the surface.

The function here lives on the flat torus, the square with opposite sides glued: \(f=\cos2\pi x+a\cos2\pi y\) plus a bump of height \(h\). Without the bump there are four critical points and every count is 2, so \(\partial=0\) and the homology \((1,2,1)\) can be read straight off the critical points. Raise the bump and an extra maximum and saddle appear, joined by one flow line: \(\partial\) pairs them off and the homology does not move.""",
 r"""臨界点を数えると不等式が得られ、そのあいだの流線を数えるとホモロジーそのものが得られます。\(-f\) の勾配流を下り坂に流します。鞍点を出る流線は極小点へ下り、鞍点に入ってくる流線は極大点から下ってきます。

試す：こぶを高くして動かし、余分な極大点と鞍点が現れてもホモロジーが変わらないのを見てください。

下降多様体と上昇多様体が横断的に交わる関数（モース・スメール条件で、ここでは鞍点から鞍点へ向かう流線がないことを意味します）では、曲面の上で指数 \(k\) の臨界点から指数 \(k-1\) の臨界点への流線は有限本です。指数 \(k\) の臨界点一つにつき一つの基底をもつ \(\mathbb Z_2\) 上のベクトル空間を \(C_k\) とし、\(\partial p=\sum_q n(p,q)\,q\) と定めます。\(n(p,q)\) は \(p\) から \(q\) への流線の本数を 2 を法としてとったものです。すると \(\partial\circ\partial=0\) が成り立ち、このモース複体のホモロジーは曲面のホモロジーに一致します。

ここでの関数は平坦なトーラス、つまり向かい合う辺を貼り合わせた正方形の上にあり、\(f=\cos2\pi x+a\cos2\pi y\) に高さ \(h\) のこぶを加えたものです。こぶがなければ臨界点は 4 個で、本数はどれも 2 なので \(\partial=0\) となり、ホモロジー \((1,2,1)\) は臨界点からそのまま読み取れます。こぶを高くすると余分な極大点と鞍点が現れ、1 本の流線で結ばれます。\(\partial\) がそれらを打ち消し合わせ、ホモロジーは動きません。""",
 [('Chains','鎖',r"C_k=\mathbb Z_2\bigl\langle p:\ \lambda(p)=k\bigr\rangle"),
  ('Boundary map','境界作用素',r"\begin{aligned}&\partial p=\sum_{\lambda(q)=\lambda(p)-1}\\&\quad\bigl(\#\{\text{flow lines } p\to q\}\bmod 2\bigr)\,q\end{aligned}"),
  ('Twice gives zero','二度施すと 0',r"\partial\circ\partial=0"),
  ('Homology','ホモロジー',r"H_k(C_*,\partial)\cong H_k(M;\mathbb Z_2)"),
  ('Betti numbers','ベッチ数',r"b_k=n_k-\operatorname{rk}\partial_k-\operatorname{rk}\partial_{k+1}\le n_k")],
 r"For \(f=\cos2\pi x+a\cos2\pi y\) with \(0<a<1\): the maximum is \((0,0)\) with \(f=1+a\), the minimum \((\tfrac12,\tfrac12)\) with \(f=-1-a\), and the saddles \((0,\tfrac12)\) and \((\tfrac12,0)\) with \(f=1-a\) and \(a-1\). The lines \(x=0\) and \(y=\tfrac12\) are invariant under the flow, so from the saddle \((0,\tfrac12)\) one flow line climbs to \((0,0)\) and the other to \((0,1)\), the same point of the torus: the count is 2, and \(\partial p=0\). The same happens everywhere, so \(H_*=C_*=(\mathbb Z_2,\mathbb Z_2^2,\mathbb Z_2)\). With the bump, \((n_0,n_1,n_2)=(1,3,2)\) and both maxima reach the new saddle \(q_3\) an odd number of times: \(\partial_2\) has rank 1, so \(b_2=2-1=1\) and \(b_1=3-0-1=2\).",
 r"\(0<a<1\) のとき \(f=\cos2\pi x+a\cos2\pi y\) を考えます。極大点は \((0,0)\) で \(f=1+a\)、極小点は \((\tfrac12,\tfrac12)\) で \(f=-1-a\)、鞍点は \((0,\tfrac12)\) と \((\tfrac12,0)\) で、\(f=1-a\) と \(a-1\) です。直線 \(x=0\) と \(y=\tfrac12\) は流れで不変なので、鞍点 \((0,\tfrac12)\) からの流線は 1 本が \((0,0)\) へ、もう 1 本が \((0,1)\) へ上ります。これはトーラスの同じ点なので本数は 2 で、\(\partial p=0\) です。どこでも同じことが起こるので、\(H_*=C_*=(\mathbb Z_2,\mathbb Z_2^2,\mathbb Z_2)\) です。こぶがあると \((n_0,n_1,n_2)=(1,3,2)\) で、二つの極大点はどちらも新しい鞍点 \(q_3\) に奇数回届きます。\(\partial_2\) の階数は 1 なので、\(b_2=2-1=1\)、\(b_1=3-0-1=2\) です。",
 r"Mod 2 coefficients avoid orientations; with integer coefficients each flow line carries a sign, and two lines can cancel or add. The construction needs the Morse–Smale condition. The flow lines are integrated numerically with a fourth-order Runge–Kutta method, so where a line passes very close to another saddle the function is nearly not Morse–Smale, a slight move can change which counts are odd, and the readout warns; the homology never changes. That the Morse complex computes singular homology is a theorem, not something the figure proves.",
 r"mod 2 係数を使うと向きを考えずにすみます。整数係数では流線一本一本に符号が付き、2 本が打ち消し合うことも足し合わさることもあります。この構成にはモース・スメール条件が必要です。流線は 4 次のルンゲ・クッタ法で数値的に積分しているので、流線が別の鞍点のすぐ近くを通るところでは関数はモース・スメールでなくなる寸前で、少し動かすとどの本数が奇数かが変わり得ます。そのときは読み出しが警告を出しますが、ホモロジーは決して変わりません。モース複体が特異ホモロジーを計算するというのは定理であって、図が証明しているわけではありません。",
 'How can a Morse function on the torus with six critical points still give the homology of the torus, which needs only four?','臨界点が 6 個あるトーラス上のモース関数から、4 個で足りるはずのトーラスのホモロジーが得られるのはなぜですか？',
 r"The two extra critical points, a maximum and a saddle, are joined by exactly one flow line, so the boundary map sends the maximum to the saddle with coefficient 1. That raises the rank of \(\partial_2\) by one, which removes one from \(b_2\) and one from \(b_1\), and leaves \((1,2,1)\).",
 r"余分な二つの臨界点、極大点と鞍点は、ちょうど 1 本の流線で結ばれているので、境界写像は極大点を係数 1 で鞍点に送ります。それで \(\partial_2\) の階数が 1 増え、\(b_2\) と \(b_1\) から 1 ずつ引かれて \((1,2,1)\) が残ります。",
 [p('a',r'Anisotropy \(a\)',r'異方性 \(a\)',0.4,1.6,0.05,0.7),p('h',r'Bump height \(h\)',r'こぶの高さ \(h\)',-2.5,2.5,0.05,1.4),p('bx',r'Bump center \(x_0\)',r'こぶの中心 \(x_0\)',0,1,0.01,0.3),p('by',r'Bump center \(y_0\)',r'こぶの中心 \(y_0\)',0,1,0.01,0.22)])])
