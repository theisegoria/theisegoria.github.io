# Addition by hand: structural mechanics (exec'd by build.py after batch-six.py). The first two labs are 3D, the third too.
add_expansion('structural-mechanics','Structural mechanics: how bridges carry load','構造力学：橋はどう荷重を支えるか',r"""A bridge, a crane or a building frame is a machine for moving load to the ground through the members that can carry it. A truss does it with bars that only push or pull, so every force follows from the balance of each joint, and the whole problem is a linear system.

A beam does it by bending: shear force and bending moment diagrams say where it is working hardest, and the depth of its section sets both the stress and, cubically, the sag.

A slender column does it only up to a critical load, past which it bows sideways in a shape fixed by how its ends are held and braced. Three ideas, equilibrium, curvature and stability, carry most of structural design.""",r"""橋もクレーンも建物の骨組みも、荷重を、それを受け持てる部材を通して地面へ運ぶ機械です。トラスは押しか引きしか受けない棒でそれを行うので、すべての力が各節点のつり合いから決まり、問題全体が連立一次方程式になります。

はりは曲がることでそれを行い、せん断力とモーメントの図が、どこが最も働いているかを教え、断面の高さが応力を決め、たわみには三乗で効きます。

細長い柱は限界荷重までしか荷重を運べず、それを超えると、端の支え方と横の支えで決まる形に、横へ反ります。つり合い、曲率、安定性という三つの考えが、構造設計の大部分を担っています。""",'engineering','Vectors and matrices, equilibrium of forces, calculus','ベクトルと行列、力のつり合い、微積分','MIT OpenCourseWare · 2.001 Mechanics and Materials I (Fall 2006)','https://ocw.mit.edu/courses/2-001-mechanics-materials-i-fall-2006/',[
L('truss-bridge','1. A truss bridge, joint by joint','1. 節点ごとに解くトラス橋',
 r"""A truss is a stack of triangles made of bars pinned at their ends, so every bar carries only a push or a pull along its own length. That turns the whole problem into linear algebra: the forces on each joint must add to zero, two equations per joint, and a determinate truss with \(m\) bars, \(j\) joints and three support reactions has exactly \(m+3=2j\) unknowns and equations.

Try: Drag the load along the deck and watch bars trade tension for compression; raise the truss and watch the chord forces fall.

This is the method of joints, solved here for Pratt, Howe and Warren trusses. Pick a joint to see its forces close into a polygon.""",
 r"""トラスは両端をピンで留めた棒を三角形に積み上げたもので、どの棒も自分の長さの方向の押しか引きだけを受けます。そのため問題全体が線形代数になります。各節点に働く力の和はゼロで、節点ごとに方程式が二つあり、棒が \(m\) 本、節点が \(j\) 個、支点反力が三つの静定トラスでは、未知数と方程式がちょうど \(m+3=2j\) 個です。

試す：荷重を床版に沿ってドラッグすると、棒が引張と圧縮を入れ替えるのが見えます。トラスを高くすると弦材の力が下がります。

これが節点法で、ここではプラット、ハウ、ワーレンの三種のトラスを解いています。節点を選ぶと、その節点の力が多角形として閉じます。""",
 [('Balance at a joint','節点のつり合い',r"\sum\mathbf F_{\rm joint}=\mathbf 0"),
  ('Determinate truss','静定トラス',r"m+3=2j"),
  ('Chord force','弦材の力',r"F_{\rm chord}=\frac{M}{h}"),
  ('Diagonal force','斜材の力',r"F_{\rm diagonal}=\frac{V}{\sin\theta}")],
 r'Take a Pratt truss of six 4 m panels, 4 m high, with 100 kN on joint L2 (x = 8 m). The reactions are \(R_A=100\times16/24=66.7\) kN and \(R_B=33.3\) kN. Next to the load the beam moment is \(M=66.7\times8=533\) kN·m, so the top chord U1U2 is squeezed and the bottom chord L2L3 stretched by \(M/h=133\) kN. The two diagonals left of the load carry the shear \(V=66.7\) kN at 45°: \(66.7/\sin45^\circ=94.3\) kN of tension. In the panel just right of the load the shear has reversed to \(-33.3\) kN, so its diagonal U2L3 is in compression, 47.1 kN: a Pratt diagonal is a tie only while the shear keeps the sign it was designed for.',
 r'4 m のパネルが六つ、高さ 4 m のプラットトラスで、節点 L2（x = 8 m）に 100 kN をかけます。反力は \(R_A=100\times16/24=66.7\) kN と \(R_B=33.3\) kN です。荷重の隣ではりとしてのモーメントが \(M=66.7\times8=533\) kN·m なので、上弦材 U1U2 は押され、下弦材 L2L3 は \(M/h=133\) kN で引かれます。荷重より左の二本の斜材は、せん断力 \(V=66.7\) kN を 45° で受け持ち、\(66.7/\sin45^\circ=94.3\) kN の引張です。荷重のすぐ右のパネルではせん断力が \(-33.3\) kN に反転するので、その斜材 U2L3 は 47.1 kN の圧縮になります。プラットの斜材が引張材でいられるのは、せん断力が設計どおりの符号をもつ間だけです。',
 r'Real joints are bolted or welded, not pinned, and bars also bend under their own weight; the pin-jointed model is accurate for slender bars loaded at the joints. The deck load is shared between the two joints either side by the lever rule, and self-weight is ignored. A real bridge is designed for the worst position of a moving load, which is what the Drive button sweeps through. Bar thickness in the picture follows the square root of the force, as if every bar were sized to the same stress.',
 r'実際の接合部はピンではなくボルトか溶接で、棒は自重でも曲がります。ピン接合のモデルは、細い棒に節点で荷重をかける場合に正確です。床版の荷重は、てこの原理で両側の二つの節点に分けられ、自重は無視しています。実際の橋は移動する荷重の最悪の位置に対して設計され、「荷重を端から端へ動かす」ボタンはその位置を順に通ります。図の棒の太さは力の平方根に比例し、どの棒も同じ応力になるよう寸法を決めたような描き方です。',
 'Why does a taller truss need less steel in its chords?','なぜ高いトラスほど弦材の鋼が少なくて済むのですか？',
 r'Because the chords resist the bending moment as a couple: an equal pull in the bottom chord and push in the top chord, a distance \(h\) apart, give a moment \(F h\). The load fixes \(M\) at each section, so \(F=M/h\), and doubling \(h\) halves every chord force. The price is longer diagonals and verticals and more wind area, so there is a best depth, usually between a sixth and a tenth of the span.',
 r'弦材はモーメントを偶力として受けるからです。下弦材の引きと上弦材の押しが等しく、距離 \(h\) 離れていれば、モーメントは \(Fh\) です。荷重が各断面の \(M\) を決めるので \(F=M/h\) となり、\(h\) を二倍にすれば弦材の力はすべて半分になります。代わりに斜材と垂直材が長くなり、風を受ける面積も増えるので、最適な高さがあり、たいてい支間の六分の一から十分の一です。',
 [c('type','Truss type','トラスの種類',0,2,1,0,[['Pratt','プラット'],['Howe','ハウ'],['Warren','ワーレン']]),p('n','Panels','パネル数',4,8,2,6),p('h','Height h (m)','高さ h（m）',2,8,0.5,4),p('P','Load P (kN)','荷重 P（kN）',0,200,5,100),p('x','Load position x (m)','荷重の位置 x（m）',0,24,0.1,8),p('joint','Joint to inspect','調べる節点',0,17,1,4)]),
L('beam-diagrams','2. Shear, moment and deflection','2. せん断力、モーメント、たわみ',
 r"""A beam resists load by bending. Cut it anywhere and the two halves are held in balance by a shear force \(V\) and a bending moment \(M\) across the cut: \(V\) is the net vertical force of everything to its left, \(M\) its net turning effect, and \(V\) is the slope of \(M\).

Try: Choose how the beam is held, put loads on it, and read \(V\), \(M\), the deflection and the stress at any section; the numbers come from a finite-element solution that matches the textbook closed forms.

Euler and Bernoulli added one assumption, that cross-sections stay flat and square to the bent axis, which makes the curvature proportional to the moment. The stress then varies linearly through the depth, zero on the neutral axis and largest on the faces.""",
 r"""はりは曲がることで荷重に抵抗します。どこで切っても、切断面を通るせん断力 \(V\) と曲げモーメント \(M\) が、二つの半分をつり合わせています。\(V\) は切断面より左にあるものすべての鉛直方向の合力、\(M\) はその回転させる効果の合計で、\(V\) は \(M\) の傾きです。

試す：はりの支え方を選び、荷重をかけ、任意の断面で \(V\)、\(M\)、たわみ、応力を読んでください。数値は有限要素法の解で、教科書の閉じた式と一致します。

オイラーとベルヌーイは、断面は平らなまま曲がった軸に直交しつづけるという仮定を一つ加え、それによって曲率がモーメントに比例します。応力は高さ方向に直線的に変わり、中立軸でゼロ、表面で最大です。""",
 [('Moment, shear and load','モーメント、せん断力、荷重',r"\begin{aligned}\frac{dM}{dx}&=V\\\frac{d^2M}{dx^2}&=-w\end{aligned}"),
  ('Curvature','曲率',r"EI\,\frac{d^2y}{dx^2}=-M"),
  ('Bending stress','曲げ応力',r"\sigma_{\max}=\frac{M\,(h/2)}{I}=\frac{6M}{bh^2}"),
  ('Second moment of area','断面二次モーメント',r"I=\frac{bh^3}{12}"),
  ('Shear stress','せん断応力',r"\tau_{\max}=\frac{3V}{2A}")],
 r'A 6 m steel beam, 150 mm wide and 300 mm deep, has \(I=bh^3/12=3.375\times10^{-4}\) m⁴ and \(EI=67\,500\) kN·m². It is simply supported and carries 40 kN at 2 m. The reactions are \(40\times4/6=26.7\) kN and 13.3 kN, the largest moment is under the load, \(M=26.7\times2=53.3\) kN·m, and the largest stress is \(6M/bh^2=6\times53.3\times10^3/(0.15\times0.3^2)=23.7\) MPa. The deflection under the load is \(Pa^2b^2/(3EIL)=40\times4\times16/(3\times67\,500\times6)=2.11\) mm, one 2850th of the span. Making the beam 400 mm deep instead raises \(EI\) by \((4/3)^3=2.37\) and cuts the stress by \((3/4)^2\).',
 r'幅 150 mm、高さ 300 mm、長さ 6 m の鋼のはりは、\(I=bh^3/12=3.375\times10^{-4}\) m⁴、\(EI=67\,500\) kN·m² です。単純支持で、2 m の位置に 40 kN をかけます。反力は \(40\times4/6=26.7\) kN と 13.3 kN、モーメントは荷重の真下で最大の \(M=26.7\times2=53.3\) kN·m、最大応力は \(6M/bh^2=6\times53.3\times10^3/(0.15\times0.3^2)=23.7\) MPa です。荷重の真下のたわみは \(Pa^2b^2/(3EIL)=40\times4\times16/(3\times67\,500\times6)=2.11\) mm で、支間の 2850 分の 1 です。代わりに高さを 400 mm にすると、\(EI\) は \((4/3)^3=2.37\) 倍になり、応力は \((3/4)^2\) 倍になります。',
 r'Euler–Bernoulli theory ignores the deformation caused by shear, which matters for short deep beams (span under about ten times the depth), and it assumes small slopes. The drawing exaggerates the deflection by the factor in the readout so that it can be seen; every number is the true one. The material is elastic steel (E = 200 GPa) and the stress is not checked against yield. The shear stress shown is the parabola for a rectangular section.',
 r'オイラー・ベルヌーイの理論はせん断による変形を無視するので、短くて高いはり（支間が高さの約十倍未満）では誤差が出ます。また傾きは小さいと仮定します。図ではたわみが見えるよう、読み取り欄の倍率で誇張していますが、数値はすべて本当の値です。材料は弾性の鋼（E = 200 GPa）で、応力を降伏応力とは比べていません。表示したせん断応力は長方形断面の放物線です。',
 'Why does bending stress vanish on the neutral axis while the shear stress is largest there?','なぜ曲げ応力は中立軸でゼロなのに、せん断応力はそこで最大になるのですか？',
 r'Bending stress is proportional to the distance from the neutral axis, so it is zero there. Shear stress is what stops the layers above a given level from sliding over the layers below it, and it equals the rate at which the bending force in the part of the section above that level grows along the beam. That part is largest when the level is the neutral axis, so \(\tau\) peaks there, at \(1.5V/A\) for a rectangle.',
 r'曲げ応力は中立軸からの距離に比例するので、そこではゼロです。せん断応力は、ある高さより上の層がその下の層の上をすべるのを止めるもので、その高さより上の部分の曲げの力が、はりに沿ってどれだけ増えるかに等しくなります。その部分が最も大きいのは高さが中立軸のときなので、\(\tau\) はそこで最大になり、長方形では \(1.5V/A\) です。',
 [c('sup','Supports','支持',0,3,1,1,[['Cantilever','片持ち'],['Simple','単純支持'],['Fixed–fixed','両端固定'],['Fixed–pinned','固定・ピン']]),p('P','Point load P (kN)','集中荷重 P（kN）',0,100,1,40),p('a','Load position a (m)','荷重の位置 a（m）',0,6,0.1,2),p('w','Uniform load w (kN/m)','等分布荷重 w（kN/m）',0,30,1,0),p('h','Depth h (mm)','高さ h（mm）',100,500,10,300),p('cut','Section at x (m)','断面の位置 x（m）',0,6,0.1,3)]),
L('column-modes','3. Buckling modes and bracing','3. 座屈モードと支え',
 r"""Squeeze a slender rod along its axis and it stays straight until a critical load, then bows sideways. Euler found that load by asking when a bent shape could be in balance: the deflection obeys \(w^{\prime\prime}+k^2w=0\) with \(k^2=P/EI\), a sine and a cosine plus a straight line, and the end conditions decide which combinations are allowed.

Try: Put a lateral brace at the node of the second mode and see the column carry four times the load.

Only certain values of \(\kappa=kL\), the roots of a determinant, allow a bowed shape at all. They are the buckling loads, and the shapes are the modes. A pinned column gives \(\kappa=\pi,2\pi,3\pi\); clamping or freeing an end moves the roots, which is what the effective length \(KL\) records. A rigid lateral brace is one more constraint: put it at the node of the second mode and the column carries four times the load.""",
 r"""細長い棒を軸方向に押すと、限界荷重まではまっすぐで、その後に横へ反ります。オイラーはこの荷重を、曲がった形がつり合いうるのはいつかと問うて求めました。たわみは \(k^2=P/EI\) として \(w^{\prime\prime}+k^2w=0\) に従い、正弦と余弦と直線の和で、端の条件がどの組み合わせを許すかを決めます。

試す：第二モードの節に横の支えを置き、柱が四倍の荷重に耐えることを確かめてください。

\(\kappa=kL\) が行列式の根になる特別な値のときだけ、反った形が存在できます。それが座屈荷重で、その形がモードです。両端ピンでは \(\kappa=\pi,2\pi,3\pi\) となり、端を固定したり自由にしたりすると根が動きます。それを表すのが有効長さ \(KL\) です。剛な横の支えはもう一つの拘束です。第二モードの節に置くと、柱は四倍の荷重に耐えます。""",
 [('Buckling loads','座屈荷重',r"P_n=\frac{\kappa_n^{2}\,EI}{L^{2}}=\frac{\pi^2EI}{(K_nL)^2}"),
  ('Effective length factor','有効長さ係数',r"K_n=\frac{\pi}{\kappa_n}"),
  ('First root for each support','支え方ごとの最初の根',r"\begin{aligned}\kappa_1&=\pi&&\text{pinned–pinned}\\\kappa_1&=\tfrac{\pi}{2}&&\text{fixed–free}\\\kappa_1&=2\pi&&\text{fixed–fixed}\\\kappa_1&=4.4934&&\text{fixed–pinned }(\tan\kappa=\kappa)\end{aligned}")],
 r'The steel tube is 60 mm across with a 4 mm wall, so \(I=2.77\times10^{-7}\) m⁴ and \(EI=55.5\) kN·m², and it is 3 m long. Pinned at both ends it buckles at \(\pi^2EI/L^2=60.8\) kN, a stress of only 86 MPa, a third of yield. Fixed at the base and free at the top, \(\kappa=\pi/2\) and the load falls to 15.2 kN (\(K=2\)). Fixed at both ends, \(\kappa=2\pi\) and it rises to 243 kN (\(K=0.5\)); fixed–pinned gives 124 kN (\(K=0.699\)). A brace at mid-height on the pinned column also lifts the load to 243 kN, because the first bowed shape now has a node there. A brace at 0.3L is worth a factor 3.2.',
 r'鋼管は直径 60 mm、肉厚 4 mm で \(I=2.77\times10^{-7}\) m⁴、\(EI=55.5\) kN·m²、長さは 3 m です。両端ピンなら \(\pi^2EI/L^2=60.8\) kN で座屈し、そのときの応力は降伏応力の三分の一の 86 MPa にすぎません。下端固定で上端自由なら \(\kappa=\pi/2\) で荷重は 15.2 kN に下がります（\(K=2\)）。両端固定なら \(\kappa=2\pi\) で 243 kN に上がり（\(K=0.5\)）、固定・ピンでは 124 kN です（\(K=0.699\)）。両端ピンの柱の中央に支えを置いても荷重は 243 kN になります。最初に反る形がそこに節をもつようになるからです。0.3L の高さの支えは 3.2 倍の価値があります。',
 r'These are the loads for a perfectly straight, elastic column. A real column is crooked and slightly off axis and fails below Euler’s load; a stocky one (\(KL/r\) below about 89 for this steel) yields before it buckles, and the readout says so. Linear theory fixes the shape but not the size of the deflection, so the amplitude drawn is a fixed small amount. The brace is perfectly rigid; a real brace needs enough stiffness, and a flexible one gives a load between the braced and unbraced values.',
 r'これらは完全にまっすぐな弾性の柱の荷重です。実際の柱は曲がっていたり軸からわずかにずれていたりして、オイラー荷重より低い荷重で壊れます。太短い柱（この鋼では \(KL/r\) がおよそ 89 未満）は座屈する前に降伏し、読み取り欄がそれを知らせます。線形理論は形を決めますが、たわみの大きさは決めないので、表示の振幅は小さな一定の値です。支えは完全に剛としています。実際の支えには十分な剛性が必要で、柔らかい支えでは、支えありと支えなしの間の荷重になります。',
 'Why does a brace right next to one end of a pinned column help so much?','なぜ両端ピンの柱の一端のすぐ隣の支えが、それほど効くのですか？',
 r'Because the bowed shape must now be zero at the end and again at the brace, a short distance away, so it has almost no slope there: the brace stops the end from turning, like a clamp. A pinned column with a brace next to one end buckles like a fixed–pinned one, at about 2.05 times the load, with \(K\approx0.7\). The most effective place is mid-height, where the brace sits at the node of the second mode and the gain is 4.',
 r'反った形は端でゼロになり、少し離れた支えでもゼロにならなければならないので、そこでの傾きがほとんどなくなるからです。支えが端の回転を止め、固定端のように働きます。一端のすぐ隣に支えをもつ両端ピンの柱は、固定・ピンの柱と同じように、約 2.05 倍の荷重で、\(K\approx0.7\) で座屈します。最も効果的な位置は中央で、支えが第二モードの節にあたり、増加は 4 倍になります。',
 [c('bc','End conditions','端の条件',0,3,1,0,[['Pinned–pinned','両端ピン'],['Fixed–free','固定・自由'],['Fixed–fixed','両端固定'],['Fixed–pinned','固定・ピン']]),c('brace','Lateral brace','横の支え',0,1,1,0,[['None','なし'],['Brace','あり']]),p('bh','Brace height z/L','支えの高さ z/L',0.05,0.95,0.01,0.5),p('mode','Mode n','モード n',1,3,1,1),p('len','Length L (m)','長さ L（m）',1,6,0.1,3)])])
