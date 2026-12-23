# Addition by hand: continuum mechanics (exec'd by build.py after batch-six.py).
add_expansion('continuum-mechanics','Continuum mechanics: how solids stretch, bend and buckle','連続体力学：固体はどう伸び、曲がり、座屈するか','Continuum mechanics treats a solid as a smooth body whose every small piece can stretch, shear and turn. The deformation gradient says exactly how each piece moves, and separating its stretch from its rotation is the key to measuring strain correctly. Applied to a slender beam, the same ideas give the Euler–Bernoulli equation for bending; applied to a slender column under compression, they predict a load at which straightness itself becomes unstable.','連続体力学は固体を、どの小さな部分も伸び、せん断し、回転できるなめらかな物体として扱います。変形勾配は各部分がどう動くかを正確に表し、その伸びと回転を分けることがひずみを正しく測る鍵です。細長いはりに当てはめると同じ考えから曲げのオイラー・ベルヌーイ方程式が得られ、圧縮を受ける細長い柱に当てはめると、まっすぐであること自体が不安定になる荷重が予言されます。','physics','Linear algebra, calculus and Newton’s laws','線形代数、微積分、ニュートンの法則','MIT OpenCourseWare · 2.001 Mechanics and Materials I (Fall 2006)','https://ocw.mit.edu/courses/2-001-mechanics-materials-i-fall-2006/',[
L('deformation-gradient','1. Deformation gradient, stretch and rotation','1. 変形勾配、伸びと回転',
 r"""Follow a small square of material as the body deforms. If the deformation is smooth, close enough to any point it is linear: a vector of material \(dX\) becomes \(dx = F\,dX\), where F is the deformation gradient. Its columns are where the two edges of the square go.

Try: Drag the edges, then add a rigid rotation and see which strain measure notices.

Every such F splits uniquely into a pure stretch U along two perpendicular directions followed by a rotation R, and only the stretch should count as strain.""",
 r"""物体が変形するときの材料の小さな正方形を追いかけます。変形がなめらかなら、どの点でも十分近くでは線形で、材料のベクトル \(dX\) は \(dx = F\,dX\) になります。F が変形勾配で、その列は正方形の二つの辺の行き先です。

試す：辺をドラッグし、それから剛体回転を加えて、どのひずみの尺度がそれに気づくかを見てください。

このような F はどれも、直交する二方向に沿った純粋な伸び U と、それに続く回転 R にただ一通りに分かれ、ひずみとして数えるべきなのは伸びだけです。""",
 [('Deformation gradient','変形勾配',r"F=\frac{\partial x}{\partial X}"),
  ('Rotation and stretch','回転と伸び',r"\begin{aligned}F&=RU\\U&=\sqrt{F^{\mathsf T}F}\end{aligned}"),
  ('Green strain','グリーンひずみ',r"E=\tfrac12\big(F^{\mathsf T}F-I\big)"),
  ('Small strain','微小ひずみ',r"\varepsilon=\tfrac12\big(F+F^{\mathsf T}\big)-I"),
  ('Area change','面積の変化',r"J=\det F=\lambda_1\lambda_2")],
 r'Simple shear by \(\gamma=0.6\), \(F=\begin{pmatrix}1&0.6\\0&1\end{pmatrix}\), keeps the area (\(J=1\)) but stretches by \(\lambda_1=\gamma/2+\sqrt{1+\gamma^2/4}=1.344\) and shortens by \(\lambda_2=1/\lambda_1=0.744\), along axes that are then turned by \(-16.7^\circ\). The Green–Lagrange principal strains are 0.403 and \(-0.223\); the small-strain estimate gives \(\pm0.3\). A rigid turn by 30° has \(E=0\), yet its small strain is \(\cos30^\circ-1=-0.134\) in every direction.',
 r'\(\gamma=0.6\) の単純せん断 \(F=\begin{pmatrix}1&0.6\\0&1\end{pmatrix}\) は面積を保ちます（\(J=1\)）が、\(\lambda_1=\gamma/2+\sqrt{1+\gamma^2/4}=1.344\) だけ伸び \(\lambda_2=1/\lambda_1=0.744\) だけ縮みます。その軸はその後 \(-16.7^\circ\) 回ります。グリーン・ラグランジュの主ひずみは 0.403 と \(-0.223\) で、微小ひずみの見積もりは \(\pm0.3\) です。30° の剛体回転では \(E=0\) なのに、微小ひずみはどの方向にも \(\cos30^\circ-1=-0.134\) になります。',
 r'The deformation here is homogeneous: the same F everywhere, so straight lines stay straight. In a real body F varies from point to point and this picture applies to each infinitesimal neighborhood. The Mohr diagram plots, for each plane through the point, its normal strain against half its shear strain, as in the strain tensor’s components.',
 r'ここでの変形は一様で、どこでも同じ F なので、直線は直線のままです。実際の物体では F は点ごとに変わり、この図はそれぞれの無限小の近傍に当てはまります。モールの図は、点を通る各面について、その垂直ひずみとせん断ひずみの半分（ひずみテンソルの成分どおり）を描いています。',
 'Why is the small strain ε wrong under a rotation, when it is used everywhere in engineering?','微小ひずみ ε は工学のいたるところで使われているのに、なぜ回転のもとでは誤るのですか？',
 r'Because it is the first-order part of E. Writing \(F=I+H\), \(E=\varepsilon+\tfrac12H^{\mathsf T}H\), and for a rotation by θ the quadratic term is of size \(\theta^2/2\), which exactly cancels the spurious \(\cos\theta-1\). When strains and rotations are both small, say under 1%, the dropped term is under \(10^{-4}\) and ε is excellent; for rubber, soft tissue or a slender rod that rotates a lot, it is not.',
 r'ε は E の一次の部分だからです。\(F=I+H\) と書くと \(E=\varepsilon+\tfrac12H^{\mathsf T}H\) で、角 θ の回転では二次の項の大きさは \(\theta^2/2\) で、見かけの \(\cos\theta-1\) をちょうど打ち消します。ひずみと回転がどちらも小さい、たとえば 1% 未満なら、落とした項は \(10^{-4}\) 未満で ε はすばらしい近似です。ゴム、軟組織、大きく回る細い棒ではそうではありません。',
 [p('f11','F₁₁','F₁₁',-2.2,2.2,0.01,1),p('f21','F₂₁','F₂₁',-2.2,2.2,0.01,0),p('f12','F₁₂','F₁₂',-2.2,2.2,0.01,0.6),p('f22','F₂₂','F₂₂',-2.2,2.2,0.01,1),p('rot','Extra rigid rotation (°)','追加の剛体回転（°）',-90,90,1,0)]),
L('beam-bending','2. Bending of beams','2. はりの曲げ',
 r"""A beam carries load by bending: one side stretches, the other compresses, and the stress grows linearly with distance from the neutral axis. Bernoulli’s assumption that cross-sections stay plane and perpendicular to the axis turns that into one equation: the curvature equals the bending moment divided by the bending stiffness EI, which with equilibrium gives \(EI\,w^{\prime\prime\prime\prime}=-q\).

Try: Choose how the bar is held, place the load, and read the deflection, the shear and moment diagrams and the stress.""",
 r"""はりは曲がることで荷重を支えます。片側が伸び、反対側が縮み、応力は中立軸からの距離に比例して増えます。断面は平面のまま軸に垂直であり続けるというベルヌーイの仮定によって、これは一つの方程式になります。曲率は曲げモーメントを曲げ剛性 EI で割ったものに等しく、つり合いと合わせると \(EI\,w^{\prime\prime\prime\prime}=-q\) が得られます。

試す：棒の支え方を選び、荷重を置き、たわみ、せん断力図とモーメント図、応力を読んでください。""",
 [('Beam equation','はりの方程式',r"EI\,\frac{d^4w}{dx^4}=-q(x)"),
  ('Moment and shear','モーメントとせん断力',r"\begin{aligned}M&=EI\,\frac{d^2w}{dx^2}\\V&=\frac{dM}{dx}\end{aligned}"),
  ('Bending stress','曲げ応力',r"\sigma=-\frac{M\,y}{I}"),
  ('Second moment of area','断面二次モーメント',r"I=\frac{bh^3}{12}")],
 r'For the 40 × 60 mm steel bar, \(I=bh^3/12=7.2\times10^{-7}\) m⁴ and \(EI=144\) kN·m². A 3 kN load at the tip of a 1 m cantilever deflects it by \(PL^3/3EI=6.94\) mm and makes a root moment of 3 kN·m, so the outer fibers carry \(\sigma=Mc/I=3000\times0.03/7.2\times10^{-7}=125\) MPa, half the yield stress. The same load at the middle of the bar on simple supports gives only 0.43 mm, and clamped at both ends 0.11 mm.',
 r'40 × 60 mm の鋼の棒では \(I=bh^3/12=7.2\times10^{-7}\) m⁴、\(EI=144\) kN·m² です。長さ 1 m の片持ちはりの先端に 3 kN の荷重をかけると、たわみは \(PL^3/3EI=6.94\) mm で、根元のモーメントは 3 kN·m です。最も外側の繊維は \(\sigma=Mc/I=3000\times0.03/7.2\times10^{-7}=125\) MPa を負担し、降伏応力の半分です。同じ荷重を単純支持の棒の中央にかけると 0.43 mm、両端固定では 0.11 mm にしかなりません。',
 r'Euler–Bernoulli theory ignores shear deformation and assumes small slopes; it is accurate when the beam is more than about ten times longer than it is deep, as here. The deflections are exact solutions of the equation for these loads and supports, written in closed form; the drawing exaggerates them and the depth so that both can be seen.',
 r'オイラー・ベルヌーイの理論はせん断変形を無視し、傾きが小さいと仮定します。ここでのように、はりの長さが高さのおよそ十倍以上なら正確です。たわみはこれらの荷重と支持についての方程式の厳密解で、閉じた形で書いています。図では両方が見えるように、たわみと高さを誇張しています。',
 'Why does doubling a beam’s depth make it eight times stiffer, but doubling its width only twice as stiff?','なぜはりの高さを二倍にすると八倍硬くなるのに、幅を二倍にしても二倍にしかならないのですか？',
 r'Material far from the neutral axis does more work: it is strained in proportion to its distance y, carries stress in proportion to y, and that stress has a lever arm y, so its contribution to stiffness goes as \(y^2\). Integrating \(y^2\) over a depth h gives \(h^3\), while width just adds more of the same strips. This is why I-beams put almost all their material in the flanges.',
 r'中立軸から遠い材料ほど多くの仕事をするからです。距離 y に比例してひずみ、y に比例して応力を負担し、その応力は腕の長さ y をもつので、剛さへの寄与は \(y^2\) に比例します。高さ h にわたって \(y^2\) を積分すると \(h^3\) になり、幅は同じ帯を増やすだけです。だから I 形鋼は材料のほとんどをフランジに置くのです。',
 [c('sup','Supports','支持',0,2,1,0,[['Cantilever','片持ち'],['Simple','単純支持'],['Fixed–fixed','両端固定']]),p('P','Point load P (kN)','集中荷重 P（kN）',0,10,0.1,3),p('a','Load position a (m)','荷重の位置 a（m）',0,1,0.01,1),p('q','Distributed load q (kN/m)','分布荷重 q（kN/m）',0,10,0.1,0)]),
L('buckling','3. Buckling and Euler’s elastica','3. 座屈とオイラーのエラスティカ',
 r"""Push on the ends of a ruler and it stays straight, until suddenly it bows sideways. Euler found the load at which this happens in 1744: below it the straight shape is stable, above it the straight shape still balances but the slightest disturbance makes the rod bend.

Try: Choose the end conditions and the length, add a small crookedness, and load the column.

The critical load depends only on the bending stiffness and the effective length KL, set by how the ends are held. Beyond it, the exact shapes are the elastica curves Euler also described.""",
 r"""定規の両端を押すと、まっすぐなままですが、ある時突然横に反ります。オイラーは 1744 年にそれが起こる荷重を見つけました。それより下ではまっすぐな形は安定で、上ではまっすぐな形もつり合ってはいますが、わずかな乱れで棒は曲がります。

試す：端の条件と長さを選び、小さな曲がりを加え、柱に荷重をかけてください。

限界荷重は曲げ剛性と、端の支え方で決まる有効長さ KL だけで決まります。それを超えたときの厳密な形は、やはりオイラーが描いたエラスティカ曲線です。""",
 [('Critical load','限界荷重',r"P_{\rm cr}=\frac{\pi^2EI}{(KL)^2}"),
  ('Elastica','エラスティカ',r"EI\,\theta''+P\sin\theta=0"),
  ('Load beyond buckling','座屈後の荷重',r"\begin{aligned}\frac{P}{P_{\rm cr}}&=\Big(\frac{2K(p)}{\pi}\Big)^2\\\ p&=\sin\frac{\alpha}{2}\end{aligned}"),
  ('Growth of an initial bow','初期の曲がりの増え方',r"\delta=\frac{\delta_0}{1-P/P_{\rm cr}}")],
 r'A 20 mm steel rod has \(I=\pi d^4/64=7.85\times10^{-9}\) m⁴ and radius of gyration \(r=d/4=5\) mm. Pinned at both ends and 1.2 m long, its slenderness is 240 and it buckles at \(P_{\rm cr}=\pi^2EI/L^2=10.8\) kN, a stress of only 34 MPa, a seventh of yield. Past that load the elastica rises slowly: 1% more load bows the rod by 8.9% of its length with end slopes of 16°, and 10% more load by 25% with end slopes of 50°.',
 r'直径 20 mm の鋼の棒は \(I=\pi d^4/64=7.85\times10^{-9}\) m⁴、断面二次半径 \(r=d/4=5\) mm です。両端ピンで長さ 1.2 m なら細長比は 240 で、\(P_{\rm cr}=\pi^2EI/L^2=10.8\) kN で座屈します。応力はわずか 34 MPa で、降伏の七分の一です。その荷重を超えるとエラスティカはゆっくりと上がります。1% 多い荷重で棒は長さの 8.9% だけ反って端の傾きは 16°、10% 多い荷重で 25% 反って端の傾きは 50° になります。',
 r'The elastica is exact for a perfectly straight, inextensible, elastic rod; real steel yields long before such large deflections. For a crooked rod the formula \(\delta_0/(1-P/P_{\rm cr})\) holds only for small deflections, so the drawing stops at 0.985 \(P_{\rm cr}\); above \(P_{\rm cr}\) it shows the perfect rod. The Johnson parabola is an empirical design curve, not a law of mechanics.',
 r'エラスティカは完全にまっすぐで伸びない弾性の棒について厳密です。実際の鋼はそのような大きなたわみのずっと前に降伏します。曲がった棒の式 \(\delta_0/(1-P/P_{\rm cr})\) は小さなたわみでしか成り立たないので、図は 0.985 \(P_{\rm cr}\) で止まります。\(P_{\rm cr}\) を超えると完全な棒を示します。ジョンソンの放物線は経験的な設計曲線で、力学の法則ではありません。',
 'Why does freeing one end make the column four times weaker, and clamping both ends four times stronger?','なぜ一端を自由にすると柱は四分の一に弱くなり、両端を固定すると四倍強くなるのですか？',
 r'Because the buckled shapes are pieces of the same curve. A fixed–free column of length L bends like one half of a pinned–pinned column of length 2L, so its effective length is 2L; a fixed–fixed column has inflection points a quarter of the way from each end, so its middle half bends like a pinned–pinned column of length L/2. Since \(P_{\rm cr}\propto1/(KL)^2\), doubling or halving the effective length divides or multiplies the load by four.',
 r'座屈した形が同じ曲線の一部だからです。長さ L の固定・自由の柱は、長さ 2L の両端ピンの柱の半分のように曲がるので、有効長さは 2L です。両端固定の柱は各端から四分の一のところに変曲点をもち、中央の半分が長さ L/2 の両端ピンの柱のように曲がります。\(P_{\rm cr}\propto1/(KL)^2\) なので、有効長さを二倍や半分にすると荷重は四分の一や四倍になります。',
 [c('bc','End conditions','端の条件',0,2,1,0,[['Pinned–pinned','両端ピン'],['Fixed–free','固定・自由'],['Fixed–fixed','両端固定']]),p('load','Load P/P_cr','荷重 P/P_cr',0,1.6,0.01,0.9),p('imp','Initial bow δ₀ (% of L)','初期の曲がり δ₀（L の %）',0,1,0.05,0.5),p('len','Length L (m)','長さ L（m）',0.3,3,0.05,1.2)])])
