# Addition by hand: fibre bundles (exec'd by build.py). Labs 1 and 2 are 3D.
add_expansion('fibre-bundles','Fiber bundles: spaces twisted together','ファイバー束：ねじって貼り合わせた空間',r"""A cylinder and a Möbius band look the same to an ant standing on either: a short stretch of circle with a short stretch of line across it. The difference is global. Walk once round the circle carrying a line segment, and on the cylinder it comes back the way it left, on the Möbius band upside down.

A fiber bundle makes this precise. It is a space E with a map to a base space B such that over every small piece of B it looks like a product, piece times fiber, while the pieces may be glued together with a twist. The twist lives in the transition functions, and everything a bundle knows that a product does not is coded in them: whether it has a section that never vanishes, whether its fibers can be pulled apart, how much a lifted path turns when it comes home.

These experiments build three bundles you can hold. Line bundles over the circle, made from a strip by gluing its ends straight or upside down, where a section is forced to cross zero by nothing more than the intermediate value theorem. The Hopf fibration, which fills the 3-sphere with circles, one over each point of the ordinary sphere, every two of them linked once. And a connection on a circle bundle over the sphere, where a loop drawn on the base lifts to a path that comes back turned by an angle proportional to the area it encloses, the integer of proportionality being the Chern number.""",r"""円柱とメビウスの帯は、どちらの上に立つアリにとっても同じに見えます。円周の短い一部分に、直線の短い一部分が横切っているだけです。違いは大域的なものです。線分を持って円周を一周すると、円柱では出発したときと同じ向きで、メビウスの帯では上下逆さまで戻ってきます。

ファイバー束はこれを正確に述べる言葉です。全空間 E から底空間 B への写像で、B の小さな一片の上ではどこでも直積「一片 × ファイバー」に見え、ただし一片どうしはねじれをもって貼り合わされていてよいものをいいます。ねじれは変換関数に宿り、束が知っていて直積が知らないことはすべてそこに書き込まれています。どこでも 0 でない切断があるかどうか、ファイバーを引き離せるかどうか、持ち上げた道が戻ったときにどれだけ回っているか、です。

ここでの実験では、手に取れる三つの束を作ります。帯の両端をまっすぐ、または上下逆さまに貼って作る円周上の直線束では、中間値の定理だけで切断が 0 を横切ることを強いられます。ホップ・ファイバー束は 3 次元球面を円で埋め尽くし、ふつうの球面の 1 点ごとに 1 本の円があって、どの 2 本もちょうど 1 回絡み合います。そして球面上の円周束の接続では、底空間に描いたループが、囲む面積に比例した角度だけ回って戻る道に持ち上がり、その比例定数の整数がチャーン数です。""",'geometry',r"""Differential geometry (curves, surfaces, parallel transport), algebraic topology (loops and linking), complex numbers; quaternions and Lie groups help with the Hopf map""",r"""微分幾何（曲線、曲面、平行移動）、代数的位相幾何（ループと絡み数）、複素数。ホップ写像には四元数とリー群の知識が役立ちます""",'A. Hatcher · Vector Bundles and K-Theory, chapter 1 (Cornell University)','https://pi.math.cornell.edu/~hatcher/VBKT/VBpage.html',[
L('bundle-mobius','1. Line bundles over the circle: the cylinder and the Möbius band','1. 円周上の直線束：円柱とメビウスの帯',
 r"""Take the strip \([0,2\pi]\times\mathbb R\) and glue its two ends. The base is the circle of \(\varphi\), the fiber over each point is the line of \(t\), and there are exactly two ways to glue a line to a line continuously and linearly up to deformation: straight, \((2\pi,t)\sim(0,t)\), which gives the cylinder, or reversed, \((2\pi,t)\sim(0,-t)\), which gives the Möbius band.

Try: Drag the four gold points to shape a section, change the number of half twists, and cut the band open to see the strip it is made from.

The number \(g=\pm1\) is the transition function, and in space it is \((-1)^k\) for a strip given \(k\) half twists. Cut the band anywhere and it falls open into a plain strip: that is local triviality, and it is why the difference cannot be seen in any small piece. It shows up in sections, continuous choices \(s(\varphi)\) of a point in each fiber. On the Möbius band \(s(2\pi)=-s(0)\), so the section must cross zero.""",
 r"""帯 \([0,2\pi]\times\mathbb R\) をとり、その両端を貼り合わせます。底空間は \(\varphi\) の円周、各点の上のファイバーは \(t\) の直線です。直線を直線に連続かつ線形に貼る方法は、変形を除いてちょうど二通りあります。まっすぐ \((2\pi,t)\sim(0,t)\) と貼れば円柱、逆向きに \((2\pi,t)\sim(0,-t)\) と貼ればメビウスの帯です。

試す：四つの金色の点をドラッグして切断の形を変え、半ひねりの回数を変え、帯を切り開いてもとの帯を見てください。

数 \(g=\pm1\) が変換関数で、空間の中では半ひねりを \(k\) 回加えた帯の \((-1)^k\) にあたります。帯をどこで切っても、ただの帯に開きます。これが局所自明性で、どんな小さな一片を見ても違いがわからない理由です。違いは切断、つまり各ファイバーから 1 点ずつ連続に選んだ \(s(\varphi)\) に現れます。メビウスの帯では \(s(2\pi)=-s(0)\) なので、切断は 0 を横切らなければなりません。""",
 [('Gluing the strip','帯の貼り合わせ',r"\begin{aligned}&E=\bigl([0,2\pi]\times\mathbb R\bigr)\big/\bigl((2\pi,t)\sim(0,g\,t)\bigr)\\&g=(-1)^k\end{aligned}"),
  ('Section','切断',r"s(\varphi+2\pi)=g\,s(\varphi)"),
  ('Forced zero','避けられない零点',r"\begin{aligned}&g=-1\\&\Rightarrow\ s(0)\,s(2\pi)=-s(0)^2\le0\\&\Rightarrow\ \exists\,\varphi:\ s(\varphi)=0\end{aligned}")],
 r"""On the Möbius band (\(k=1\)) take \(s(\varphi)=\cos(\varphi/2)\). It satisfies the gluing rule, since \(s(2\pi)=\cos\pi=-1=-s(0)\), and it vanishes only at \(\varphi=\pi\): one zero, the least possible. On the cylinder (\(k=0\)) the section \(s=0.2+0.5\cos\varphi\) has two zeros, where \(\cos\varphi=-0.4\), at \(\varphi=1.982\) and \(4.301\), while the constant section \(s=1\) has none. With \(k=2\) the band is twisted once fully in space, but \(g=+1\), so it is the cylinder again as a bundle; only its two boundary circles notice, being linked once.""",
 r"""メビウスの帯（\(k=1\)）で \(s(\varphi)=\cos(\varphi/2)\) をとります。\(s(2\pi)=\cos\pi=-1=-s(0)\) なので貼り合わせの規則を満たし、0 になるのは \(\varphi=\pi\) だけです。零点は 1 個で、これが最小です。円柱（\(k=0\)）では切断 \(s=0.2+0.5\cos\varphi\) は \(\cos\varphi=-0.4\) となる \(\varphi=1.982\) と \(4.301\) に二つの零点をもち、定数の切断 \(s=1\) は零点をもちません。\(k=2\) では帯は空間の中で 1 回まるごとねじれていますが、\(g=+1\) なので束としてはまた円柱です。それに気づくのは二つの境界の円だけで、1 回絡み合っています。""",
 r"""A bundle is not the same as its picture in space: the bands with 0 and 2 half twists are different surfaces in space but isomorphic bundles, because isomorphism only asks for a fiber-preserving map between the total spaces, not for an ambient motion. The count of zeros is a parity only for clean crossings; a section may touch zero and turn back. The fiber is the whole line \(\mathbb R\), of which the figure draws a finite width.""",
 r"""束は空間の中での姿とは別物です。半ひねり 0 回と 2 回の帯は空間の曲面としては違いますが、束としては同型です。同型であるために必要なのは、全空間どうしのファイバーを保つ写像であって、空間の中での動かし方ではないからです。零点の個数が偶奇として決まるのは、きれいに横切る場合だけです。切断は 0 に触れて引き返すこともあります。ファイバーは直線 \(\mathbb R\) 全体で、図にはその有限の幅だけを描いています。""",
 'Why does cutting the Möbius band once along a fiber turn it into a strip, while cutting it along its core circle does not?','メビウスの帯をファイバーに沿って 1 回切るとただの帯になるのに、芯の円に沿って切るとそうならないのはなぜですか？',
 r"""A cut along a fiber removes the one place where the gluing happens, leaving a product \([0,2\pi]\times\mathbb R\), which is local triviality. A cut along the core removes the zero section instead and leaves the gluing in place: the remaining half lines are still glued upside down, so the two halves join into one band twice as long.""",
 r"""ファイバーに沿った切れ目は貼り合わせが起こるただ一か所を取り除き、直積 \([0,2\pi]\times\mathbb R\) を残します。これが局所自明性です。芯に沿った切れ目は代わりに零切断を取り除き、貼り合わせはそのまま残ります。残った半直線は上下逆さまに貼られたままなので、二つの半分はつながって 2 倍の長さの一本の帯になります。""",
 [c('k',r"""Half twists \(k\)""",r"""半ひねりの回数 \(k\)""",0,3,1,1,[['0','0'],['1','1'],['2','2'],['3','3']]),p('y0',r"""Section at \(\varphi=0\)""",r"""\(\varphi=0\) での切断""",-1,1,0.05,0.6),p('y1',r"""Section at \(\varphi=\pi/2\)""",r"""\(\varphi=\pi/2\) での切断""",-1,1,0.05,0.5),p('y2',r"""Section at \(\varphi=\pi\)""",r"""\(\varphi=\pi\) での切断""",-1,1,0.05,0.2),p('y3',r"""Section at \(\varphi=3\pi/2\)""",r"""\(\varphi=3\pi/2\) での切断""",-1,1,0.05,-0.3),p('open','Cut open at the seam','継ぎ目で切り開く',0,1,0.05,0)]),
L('bundle-hopf','2. The Hopf fibration: the 3-sphere filled with linked circles','2. ホップ・ファイバー束：絡み合う円で埋まった 3 次元球面',
 r"""The 3-sphere is the set of pairs of complex numbers with \(|z_1|^2+|z_2|^2=1\). Multiplying both by the same phase, \((z_1,z_2)\mapsto(e^{it}z_1,e^{it}z_2)\), moves a point round a circle, and these circles fill \(S^3\) without meeting.

Try: Drag the gold point on the map and choose what to draw.

Each one is the fiber over a single point of the ordinary sphere, reached by the Hopf map \(\pi(z_1,z_2)=(2z_1\bar z_2,|z_1|^2-|z_2|^2)\). To see them, project \(S^3\) stereographically from one of its points into space: circles stay circles (one becomes a straight line through infinity).

The fibers over a circle of latitude fill a torus, with each fiber winding once round it each way, and the tori for different latitudes nest inside one another. Any two fibers are linked exactly once, which a product \(S^2\times S^1\) could never do: the Hopf fibration is a circle bundle that is twisted all the way through.""",
 r"""3 次元球面は、\(|z_1|^2+|z_2|^2=1\) を満たす複素数の組全体です。両方に同じ位相を掛ける \((z_1,z_2)\mapsto(e^{it}z_1,e^{it}z_2)\) と点は円を描き、これらの円は互いに交わらずに \(S^3\) を埋め尽くします。

試す：地図の金色の点をドラッグし、何を描くか選んでください。

一本一本は、ホップ写像 \(\pi(z_1,z_2)=(2z_1\bar z_2,|z_1|^2-|z_2|^2)\) によって、ふつうの球面の 1 点の上のファイバーになっています。これを見るには、\(S^3\) をその 1 点から空間へ立体射影します。円は円のままです（一本だけは無限遠点を通る直線になります）。

緯度の円の上のファイバーはトーラスを埋め、どのファイバーもトーラスを縦横に 1 回ずつ巻きます。緯度ごとのトーラスは入れ子になります。どの 2 本のファイバーもちょうど 1 回絡み合っていて、直積 \(S^2\times S^1\) には決してできないことです。ホップ・ファイバー束は、すみずみまでねじれた円周束なのです。""",
 [('Hopf map','ホップ写像',r"\pi(z_1,z_2)=\bigl(2z_1\bar z_2,\ |z_1|^2-|z_2|^2\bigr)"),
  ('Fiber over a point','1 点の上のファイバー',r"\begin{aligned}&\pi^{-1}(\theta,\varphi)\\&\quad=\bigl\{\bigl(e^{it}\cos\tfrac\theta2,\ e^{i(t-\varphi)}\sin\tfrac\theta2\bigr)\bigr\}\end{aligned}"),
  ('Stereographic projection','立体射影',r"x\mapsto\frac{(x_1,x_2,x_3)}{1-x_4}"),
  ('Torus over a latitude','緯度の円の上のトーラス',r"R=\frac1{\cos\frac\theta2},\ \ r=\tan\frac\theta2"),
  ('Linking number','絡み数',r"\mathrm{lk}=\frac1{4\pi}\oint\!\!\oint\frac{(\mathbf a-\mathbf b)\cdot(d\mathbf a\times d\mathbf b)}{|\mathbf a-\mathbf b|^3}=1")],
 r"""The point \((z_1,z_2)=(1/\sqrt2,1/\sqrt2)\) maps to \((2\cdot\tfrac12,\,0)=(1,0,0)\), on the equator. Its fiber \((e^{it},e^{it})/\sqrt2\) projects to the circle \((\cos t,\sin t,\cos t)/(\sqrt2-\sin t)\), which lies on the torus with \(R=\sqrt2\), \(r=1\): at \(t=0\) the point is \((1,0,1)/\sqrt2\) and \((0.707-1.414)^2+0.707^2=1\). The fiber over the north pole is the unit circle in the plane \(x_3=0\). The equatorial fiber crosses that plane at \(t=\pi/2\), at distance \(1/(\sqrt2-1)=2.414\) from the axis, outside the unit disc, and at \(t=3\pi/2\), at distance \(1/(\sqrt2+1)=0.414\), inside it: one passage through the disc, linking number \(1\).""",
 r"""点 \((z_1,z_2)=(1/\sqrt2,1/\sqrt2)\) は赤道上の \((2\cdot\tfrac12,\,0)=(1,0,0)\) に移ります。そのファイバー \((e^{it},e^{it})/\sqrt2\) は円 \((\cos t,\sin t,\cos t)/(\sqrt2-\sin t)\) に射影され、\(R=\sqrt2\)、\(r=1\) のトーラスの上にあります。\(t=0\) での点は \((1,0,1)/\sqrt2\) で、\((0.707-1.414)^2+0.707^2=1\) です。北極の上のファイバーは平面 \(x_3=0\) の単位円です。赤道のファイバーはその平面を \(t=\pi/2\) で軸から距離 \(1/(\sqrt2-1)=2.414\)、つまり単位円板の外で横切り、\(t=3\pi/2\) で距離 \(1/(\sqrt2+1)=0.414\)、つまり円板の中で横切ります。円板を 1 回通り抜けるので、絡み数は \(1\) です。""",
 r"""The picture is a projection: lengths and the apparent size of the tori are distorted, and the fibers near the south pole of the base pass close to the projection point and are drawn enormous, so the map stops at \(\theta=125^\circ\). The circles are round in space because stereographic projection maps circles to circles. Linking numbers carry a sign that depends on orientations; for the Hopf fibration with its natural orientation every pair links \(+1\).""",
 r"""図は射影なので、長さやトーラスの見かけの大きさはゆがんでいます。底空間の南極に近い点のファイバーは射影の中心の近くを通り、巨大に描かれるので、地図は \(\theta=125^\circ\) までにしています。立体射影は円を円に移すので、空間の中の円は真円です。絡み数には向きによる符号がつきます。自然な向きをとったホップ・ファイバー束では、どの組も \(+1\) で絡みます。""",
 r'Why can the Hopf fibration not be the product \(S^2\times S^1\)?',r'ホップ・ファイバー束が直積 \(S^2\times S^1\) でありえないのはなぜですか？',
 r"""In a product the circles \(\{p\}\times S^1\) and \(\{q\}\times S^1\) could be separated, and a product would have a section, a copy of \(S^2\) meeting every fiber once. But \(S^3\) is simply connected while \(S^2\times S^1\) has the loop \(S^1\) that cannot be shrunk; equivalently, any two Hopf fibers are linked, which no product structure allows.""",
 r"""直積なら円 \(\{p\}\times S^1\) と \(\{q\}\times S^1\) は引き離せ、どのファイバーとも 1 回ずつ交わる \(S^2\) の写し、つまり切断があるはずです。ところが \(S^3\) は単連結で、\(S^2\times S^1\) には縮められないループ \(S^1\) があります。言い換えれば、どの 2 本のホップ・ファイバーも絡み合っていて、それはどんな直積の構造でも許されないのです。""",
 [p('th',r"""Colatitude of \(A\), \(\theta\) (°)""",r"""\(A\) の余緯度 \(\theta\)（°）""",0,125,1,100),p('ph',r"""Longitude of \(A\), \(\varphi\) (°)""",r"""\(A\) の経度 \(\varphi\)（°）""",-180,180,1,30),c('mode','Show','表示',0,2,1,1,[['Three fibers','3 本のファイバー'],['A circle of latitude','緯度の円'],['Nested tori','入れ子のトーラス']])]),
L('bundle-holonomy','3. Connections and holonomy: a lift that comes back turned','3. 接続とホロノミー：回って戻る持ち上げ',
 r"""To lift a path on the base sphere into a circle bundle you need a rule for which direction counts as horizontal, a connection. For the Hopf bundle the natural rule is that the lift never moves along the fiber: \(\mathrm{Im}\langle z,\dot z\rangle=0\).

Try: Drag the cap, change its radius, and play the lift.

Follow a loop on the base with its horizontal lift and you come back to the same fiber but not to the same point: the lift has turned by the holonomy \(\alpha\). For the Hopf connection \(\alpha\) is exactly half the solid angle the loop encloses, whatever the loop and wherever it is, because the curvature is spread evenly, \(F=\tfrac12\sin\theta\,d\theta\wedge d\varphi\). The map is equal-area, so the tinted cap's area on the screen is that solid angle.

Choose the Chern number \(n\) to switch bundles: the holonomy becomes \(n\Omega/2\), and \(n\) must be a whole number because a loop shrunk round the opposite point encloses \(4\pi\) and must return untwisted.""",
 r"""底空間の球面上の道を円周束に持ち上げるには、どの向きを水平とみなすかの規則、つまり接続が必要です。ホップ束での自然な規則は、持ち上げがファイバーに沿っては決して動かないこと、\(\mathrm{Im}\langle z,\dot z\rangle=0\) です。

試す：帽子をドラッグし、半径を変え、持ち上げを再生してください。

底空間のループを水平な持ち上げで追うと、同じファイバーには戻りますが同じ点には戻りません。持ち上げはホロノミー \(\alpha\) だけ回っています。ホップ接続では、曲率が \(F=\tfrac12\sin\theta\,d\theta\wedge d\varphi\) と一様に広がっているので、どんなループでもどこにあっても、\(\alpha\) はループが囲む立体角のちょうど半分です。地図は正積図法なので、色をつけた帽子の画面上の面積がその立体角です。

チャーン数 \(n\) を選ぶと束が切り替わり、ホロノミーは \(n\Omega/2\) になります。反対側の点のまわりで縮めたループは \(4\pi\) を囲み、ねじれずに戻らなければならないので、\(n\) は整数でなければなりません。""",
 [('Horizontal lift','水平な持ち上げ',r"\mathrm{Im}\,\langle z,dz\rangle=0"),
  ('Turning of the lift','持ち上げの回転',r"\begin{aligned}&z=e^{i\alpha}\psi\\&\Rightarrow\ d\alpha=-\mathrm{Im}\,\langle\psi,d\psi\rangle=\sin^2\tfrac\theta2\,d\varphi\\&\bigl(\psi=(\cos\tfrac\theta2,\ e^{-i\varphi}\sin\tfrac\theta2)\bigr)\end{aligned}"),
  ('Curvature','曲率',r"F=\tfrac12\sin\theta\,d\theta\wedge d\varphi"),
  ('Holonomy','ホロノミー',r"\mathrm{hol}(\gamma)=n\!\iint_{\text{inside}}\!F=\frac{n\,\Omega}{2}\pmod{2\pi}"),
  ('Chern number','チャーン数',r"c_1=\frac1{2\pi}\int_{S^2}F=n")],
 r"""A cap of angular radius \(60^\circ\) encloses \(\Omega=2\pi(1-\cos60^\circ)=\pi\), so in the Hopf bundle its boundary has holonomy \(\pi/2=90^\circ\), wherever the cap sits. In the unit tangent bundle (\(n=2\)) the same loop gives \(180^\circ\), the rotation of a tangent vector parallel transported round it. The geodesic octant with vertices on the three axes has three right angles, area \(3\cdot\tfrac\pi2-\pi=\tfrac\pi2\), and holonomy \(\tfrac\pi4=45^\circ\); the eight octants together give \(8\cdot\tfrac\pi4=2\pi\), so \(c_1=1\). The equator gives \(\pi\) for \(n=1\) and nothing for \(n=2\).""",
 r"""角半径 \(60^\circ\) の帽子は \(\Omega=2\pi(1-\cos60^\circ)=\pi\) を囲むので、ホップ束ではその縁のホロノミーは、帽子がどこにあっても \(\pi/2=90^\circ\) です。単位接束（\(n=2\)）では同じループで \(180^\circ\) となり、そのループに沿って接ベクトルを平行移動したときの回転と一致します。三つの軸の上に頂点をもつ測地的な八分球面三角形は三つの直角をもち、面積は \(3\cdot\tfrac\pi2-\pi=\tfrac\pi2\)、ホロノミーは \(\tfrac\pi4=45^\circ\) です。八つ合わせると \(8\cdot\tfrac\pi4=2\pi\) なので \(c_1=1\) です。赤道は \(n=1\) で \(\pi\)、\(n=2\) で回転なしを与えます。""",
 r"""Only the holonomy round a closed loop is meaningful: part way round, the angle depends on the local section used to measure it (the gauge), and the figure says which one it uses. Holonomy is defined modulo \(2\pi\), and reversing the loop reverses it. The rule "half the solid angle" is special to this connection, whose curvature is constant; another connection on the same bundle gives other holonomies, but the total curvature \(2\pi n\) is the same for all of them.""",
 r"""意味をもつのは閉じたループのホロノミーだけです。途中の角度は、測るのに使う局所切断（ゲージ）によって変わり、図ではどれを使っているかを示しています。ホロノミーは \(2\pi\) を法として定まり、ループを逆にたどれば逆になります。「立体角の半分」という規則は、曲率が一定であるこの接続に特有のものです。同じ束の別の接続では別のホロノミーになりますが、全曲率 \(2\pi n\) はどれでも同じです。""",
 'Why must the Chern number of a circle bundle over the sphere be an integer?','球面上の円周束のチャーン数が整数でなければならないのはなぜですか？',
 r"""A small loop round a point \(p\) has holonomy near zero. The same loop, seen from the other side, encloses almost the whole sphere, so its holonomy is also close to \(\int_{S^2}F\). The two must agree modulo \(2\pi\), so \(\int_{S^2}F\) is a multiple of \(2\pi\), and \(c_1=\tfrac1{2\pi}\int F\) is an integer.""",
 r"""点 \(p\) のまわりの小さなループのホロノミーはほぼ 0 です。同じループを反対側から見ると球面のほぼ全体を囲むので、そのホロノミーは \(\int_{S^2}F\) にも近くなります。二つは \(2\pi\) を法として一致しなければならないので、\(\int_{S^2}F\) は \(2\pi\) の倍数で、\(c_1=\tfrac1{2\pi}\int F\) は整数です。""",
 [p('cth',r"""Colatitude of the cap center (°)""",r"""帽子の中心の余緯度（°）""",0,180,1,55),p('cph',r"""Longitude of the cap center (°)""",r"""帽子の中心の経度（°）""",-180,180,1,-30),p('rho',r"""Angular radius of the cap \(\rho\) (°)""",r"""帽子の角半径 \(\rho\)（°）""",5,175,1,50),c('n',r"""Chern number \(n\)""",r"""チャーン数 \(n\)""",0,3,1,1,[['0, trivial','0（自明）'],['1, Hopf','1（ホップ）'],['2, tangent','2（接束）'],['3','3']])])])
