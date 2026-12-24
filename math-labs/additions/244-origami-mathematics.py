# Addition by hand: the mathematics of origami (exec'd by build.py). All three labs are 3D.
add_expansion('origami-mathematics','The mathematics of origami: flat folds, Miura-ori and rigid motion','折り紙の数学：平らに折る・ミウラ折り・剛体折り',r"""Paper bends easily but hardly stretches. That one fact turns folding into geometry: a crease pattern is a set of lines on a flat sheet, and folding is a map that keeps every distance along the paper. The questions then become exact. Which patterns can be pressed flat? Which can move without bending the parts between the creases? In how many ways?

Most of the answers start at a single point where creases meet. Pressed flat, such a corner obeys two laws. Its angles, taken alternately, add up to \(180^\circ\) each way, which is Kawasaki's theorem. And the numbers of mountain and valley folds differ by exactly two, which is Maekawa's theorem. Four creases are the least that can do anything interesting, and four creases also have a second virtue: the corner moves like a machine with a single handle.

Repeat a four-crease corner across a sheet and the whole sheet becomes one mechanism. The best known example was devised by Koryo Miura in 1970. Its panels are identical parallelograms, it opens and closes with one pull, and it has been used to fold maps and to pack a solar array for space.

The experiments fold a paper disc and test the angle condition by breaking it, open and close a Miura sheet by its corner, and work four stiff hinged plates to find the fixed ratio that links their folds.""",r"""紙は簡単に曲がりますが、ほとんど伸びません。この 1 つの事実が、折ることを幾何学に変えます。展開図は平らな紙の上の線の集まりで、折ることは、紙に沿った距離をすべて保つ写像です。すると問いは正確なものになります。どの展開図が平らに折りたためるのか。どれが、折り目の間の部分を曲げずに動けるのか。何通りの折り方があるのか。

答えの多くは、折り目が集まる 1 つの点から始まります。平らにたたむと、その頂点は 2 つの法則に従います。角を 1 つおきに足すと、どちらも \(180^\circ\) になります。川崎の定理です。また、山折りと谷折りの本数の差はちょうど 2 です。前川の定理です。おもしろいことが起こる最小の本数は 4 本で、4 本にはもう 1 つ長所があります。頂点が、取っ手が 1 つだけの機械のように動くのです。

4 本の折り目の頂点をシート全体に繰り返すと、シート全体が 1 つの機構になります。最もよく知られた例は、1970 年に三浦公亮が考案したものです。同じ形の平行四辺形の板からなり、一度引くだけで開閉でき、地図の折りたたみや、宇宙用の太陽電池パネルの収納に使われてきました。

実験では、紙の円板を折り、角の条件をわざと破って確かめます。次にミウラ折りのシートを角から開閉し、最後にちょうつがいでつないだ 4 枚のかたい板を動かして、折り角どうしを結ぶ一定の比を見つけます。""",'geometry','Euclidean geometry: angles round a point, parallelograms and rotations; trigonometry; linkages and degrees of freedom help but are not required','ユークリッド幾何（1 点のまわりの角・平行四辺形・回転）、三角関数。リンク機構と自由度を知っていると役立ちますが、必須ではありません','E. Demaine · Geometric Folding Algorithms: Linkages, Origami, Polyhedra (MIT OpenCourseWare 6.849)','https://ocw.mit.edu/courses/6-849-geometric-folding-algorithms-linkages-origami-polyhedra-fall-2012/',[
L('or-flat-vertex','1. When does a corner fold flat?','1. 頂点はいつ平らに折れるか',
 r"""Draw a few creases from the center of a paper disc and try to press the folded disc flat. For most choices of angles it refuses: the last sector ends up in the wrong place, and the paper springs open or tears. For some it closes perfectly. One simple walk tells the two apart.

Try: Drag the last gold point away from its place, press Play, and watch the walk below miss its starting point.

Imagine an ant walking once round the rim of the flat-folded disc. Every crease turns the paper over, so the ant goes forward through the first sector, back through the second, forward through the third. After the full circle it must be where it began. So the odd angles and the even angles have the same sum, and since all of them make \(360^\circ\), each sum is \(180^\circ\). This is Kawasaki's theorem, and the converse holds too: if the sums agree, some choice of folds closes the corner.

The choice of mountains and valleys is not free. Cut the tip off the flat corner and look at the cut edge: a closed path that turns by \(+180^\circ\) at each mountain and \(-180^\circ\) at each valley, and by \(360^\circ\) in all. So \(M-V=\pm2\), Maekawa's theorem.

There is one more obstacle. A sector smaller than both its neighbors cannot have two folds of the same kind at its sides, because the neighbors would have to pass through each other. Counting what is left gives the number in the readout: 4 for a general corner with four creases, 8 when all four angles are right angles, and 30 for six equal ones.""",
 r"""紙の円板の中心から何本か折り目を引き、折った円板を平らに押しつぶしてみます。たいていの角では、うまくいきません。最後の扇形が違う場所に来てしまい、紙は開こうとするか破れます。ところが、ぴったり閉じる角もあります。簡単な散歩が、その 2 つを見分けます。

試す：最後の金色の点を元の位置からずらして再生を押し、下の散歩が出発点に戻れない様子を見てください。

平らに折った円板の縁を、アリがひと回りすると考えます。折り目ごとに紙が裏返るので、アリは 1 つ目の扇形では前へ、2 つ目では後ろへ、3 つ目では前へ進みます。1 周したら出発点にいなければなりません。だから奇数番目の角の和と偶数番目の角の和は等しく、全部で \(360^\circ\) なので、それぞれ \(180^\circ\) です。これが川崎の定理で、逆も成り立ちます。和が等しければ、頂点を閉じる折り方が必ずあります。

山と谷は自由には選べません。平らにした頂点の先を切り落とし、切り口を見ると、山折りで \(+180^\circ\)、谷折りで \(-180^\circ\) 曲がり、全体で \(360^\circ\) 回る閉じた道になっています。だから \(M-V=\pm2\) です。これが前川の定理です。

障害はもう 1 つあります。両隣より小さい扇形の両側を同じ種類の折り目にすると、両隣の紙が互いを突き抜けることになります。残った選び方を数えたものが読み取り欄の数です。一般の 4 本の頂点では 4 通り、4 つの角がすべて直角なら 8 通り、6 つの角がすべて等しければ 30 通りです。""",
 [('Kawasaki','川崎の定理',r"\begin{aligned}\alpha_1+\alpha_3+\cdots&=180^\circ\\\alpha_2+\alpha_4+\cdots&=180^\circ\end{aligned}"),
  ('Maekawa','前川の定理',r"M-V=\pm2"),
  ('Folds beside a small sector','小さい扇形の両側の折り目',r"\begin{aligned}&\alpha_i<\alpha_{i-1},\ \alpha_i<\alpha_{i+1}\\&\ \Rightarrow\ \{\mu_i,\mu_{i+1}\}=\{M,V\}\end{aligned}"),
  ('Equal angles, 2n creases','等しい角、折り目 2n 本',r"\#=2\binom{2n}{n-1}")],
 r"Take \(60^\circ,75^\circ,120^\circ,105^\circ\). The odd sectors give \(60+120=180\) and the even ones \(75+105=180\), so the corner folds flat. The \(60^\circ\) sector is smaller than both neighbors, so one of its creases is a mountain and the other a valley. Three folds of one kind and one of the other then leave \(2\cdot2=4\) ways.",
 r"\(60^\circ,75^\circ,120^\circ,105^\circ\) をとります。奇数番目は \(60+120=180\)、偶数番目は \(75+105=180\) なので、平らに折れます。\(60^\circ\) の扇形は両隣より小さいので、その折り目の一方は山、もう一方は谷です。3 本が同じ種類で 1 本が別の種類になるので、選び方は \(2\cdot2=4\) 通りです。",
 r"The conditions are about one corner. A pattern with many corners can satisfy them everywhere and still be impossible to fold, because distant layers collide; deciding whether a general pattern folds flat is computationally hard. The motion shown keeps the sectors rigid and is one path of many when there are six creases.",
 r"この条件は 1 つの頂点についてのものです。頂点がたくさんある展開図では、すべての頂点で条件を満たしていても、離れた層どうしがぶつかって折れないことがあります。一般の展開図が平らに折れるかどうかの判定は、計算の上で難しい問題です。ここに示した動きは扇形をかたく保つもので、折り目が 6 本のときは数ある道筋の 1 つです。",
 r'A corner has sectors \(70^\circ,50^\circ,110^\circ,x\) in order. What must \(x\) be, and does the corner then fold flat?',r'ある頂点の扇形は順に \(70^\circ,50^\circ,110^\circ,x\) です。\(x\) はいくつで、この頂点は平らに折れますか？',
 r"The angles add up to \(360^\circ\), so \(x=130^\circ\). Then \(70+110=180\) and \(50+130=180\): it folds flat.",
 r"角の和は \(360^\circ\) なので \(x=130^\circ\) です。\(70+110=180\)、\(50+130=180\) なので、平らに折れます。",
 [c('n','Creases','折り目の数',0,1,1,0,[['Four','4 本'],['Six','6 本']]),p('fold','Fold (%)','折り具合（%）',0,100,1,56),p('a',r'Sector 1 \(\alpha_1\) (°)',r'1 番目の角 \(\alpha_1\)（°）',30,85,1,60),p('b',r'Sector 2 \(\alpha_2\) (°)',r'2 番目の角 \(\alpha_2\)（°）',45,85,1,75),p('off','Last crease off its place (°)','最後の折り目のずれ（°）',-25,25,1,0),p('pick','Choice of mountains and valleys','山と谷の選び方',0,3,1,0)]),
L('or-miura','2. The Miura fold: one pull, two directions','2. ミウラ折り：一度引けば、二方向に開く',
 r"""Fold a map in the usual way and it has a dozen separate folds, each of which can go wrong. Fold it with zigzag creases into tilted parallelograms and it becomes a single mechanism. Pull one corner and the whole sheet opens at once, in both directions. Push, and it closes.

Try: Drag the gold corner of the sheet, then switch the surface to solar cells and change the panel angle.

Every corner of the pattern has four creases with angles \(\gamma,\gamma,180^\circ-\gamma,180^\circ-\gamma\), so it folds flat. If the panels stay rigid, one number fixes everything: the angle \(\theta\) by which each panel is tilted out of the plane. The formulas below give the size of half a cell for panels with sides \(a\) and \(b\).

Multiply width by length and nearly everything cancels. The footprint of the sheet is \(\cos\theta\) times its flat area, whatever the panel angle. That is no accident: each panel is tilted by \(\theta\), so its shadow on the table is smaller by \(\cos\theta\), and the shadows do not overlap.

Pull most materials and they get thinner. Pull this sheet and it gets wider, because both dimensions depend on the same \(\theta\) and grow together. The ratio of the two strains is Poisson's ratio with its sign reversed, so here Poisson's ratio is negative. When \(\gamma\) is close to \(90^\circ\) the width does most of the work, and the sheet behaves almost like ordinary pleats.""",
 r"""地図をふつうに折ると、独立した折り目が十数本でき、それぞれが間違った向きに折れることがあります。ジグザグの折り目で傾いた平行四辺形に分けると、地図は 1 つの機構になります。角を引けば全体が一度に、しかも二方向に開きます。押せば閉じます。

試す：シートの金色の角をドラッグし、次に表面を太陽電池に切り替えて、板の角を変えてください。

この模様の頂点にはどこも 4 本の折り目があり、角は \(\gamma,\gamma,180^\circ-\gamma,180^\circ-\gamma\) なので、平らに折れます。板がかたいままなら、1 つの数がすべてを決めます。それぞれの板が平面から傾く角 \(\theta\) です。下の式は、辺の長さが \(a\) と \(b\) の板について、半周期の大きさを表します。

幅と長さを掛けると、ほとんどが打ち消し合います。シートの占める面積は、板の角によらず、広げたときの \(\cos\theta\) 倍です。偶然ではありません。どの板も \(\theta\) だけ傾くので、机に落ちる影は \(\cos\theta\) 倍になり、影どうしは重ならないからです。

ほとんどの材料は引っ張ると細くなります。このシートは引っ張ると幅も広がります。幅も長さも同じ \(\theta\) で決まり、一緒に大きくなるからです。2 つのひずみの比の符号を変えたものがポアソン比なので、ここではポアソン比は負です。\(\gamma\) が \(90^\circ\) に近いと、動くのはほとんど幅だけで、シートはふつうの蛇腹に近いふるまいをします。""",
 [('Half cell, width','半周期の幅',r"S=\frac{b\cos\theta\tan\gamma}{\sqrt{1+\cos^2\theta\tan^2\gamma}}"),
  ('Half cell, length','半周期の長さ',r"L=a\cos\gamma\sqrt{1+\cos^2\theta\tan^2\gamma}"),
  ('Pleat height','ひだの高さ',r"H=a\sin\theta\sin\gamma"),
  ('Footprint','占める面積',r"\frac{SL}{S_0L_0}=\cos\theta"),
  ("Poisson's ratio",'ポアソン比',r"\nu=-\frac{dS/S}{dL/L}=-\frac{1}{\cos^2\theta\tan^2\gamma}")],
 r"With \(\gamma=60^\circ\) and \(\theta=60^\circ\), \(\cos^2\theta\tan^2\gamma=\tfrac14\cdot3=0.75\). The width falls to \(0.655/0.866=75.6\%\) and the length to \(0.661\), so the footprint is \(0.756\cdot0.661=0.5=\cos60^\circ\). Poisson's ratio is \(-1/0.75\approx-1.33\).",
 r"\(\gamma=60^\circ\)、\(\theta=60^\circ\) では \(\cos^2\theta\tan^2\gamma=\tfrac14\cdot3=0.75\) です。幅は \(0.655/0.866=75.6\%\)、長さは \(66.1\%\) になり、占める面積は \(0.756\cdot0.661=0.5=\cos60^\circ\) です。ポアソン比は \(-1/0.75\approx-1.33\) です。",
 r"Width and length are measured between the ends of the cells, and the small overhang of the zigzag at the two ends is left out of the percentages. The panels are drawn without thickness, so the picture stops short of fully closed; a real solar array needs room at its hinges. The map is of an imaginary coast.",
 r"幅と長さは周期の端から端までで測り、両端に出るジグザグの小さなはみ出しは百分率に含めていません。板の厚みは描いていないので、図は完全に閉じる手前で止めています。実際の太陽電池パネルでは、ちょうつがいの部分に余裕が必要です。地図は架空の海岸です。",
 'Why does the footprint not depend on the panel angle?','占める面積が板の角によらないのはなぜですか？',
 r"Every panel is tilted by the same angle \(\theta\) and lies over its own patch of the table. A tilted flat figure has a shadow \(\cos\theta\) times its area, whatever its shape, so the total is \(\cos\theta\) times the sheet.",
 r"どの板も同じ角 \(\theta\) だけ傾き、それぞれ机の別の部分の上にあります。傾いた平面図形の影の面積は、形によらず \(\cos\theta\) 倍なので、全体もシートの \(\cos\theta\) 倍です。",
 [p('th',r'Tilt of the panels \(\theta\) (°)',r'板の傾き \(\theta\)（°）',0,86,1,48),p('g',r'Panel angle \(\gamma\) (°)',r'板の角 \(\gamma\)（°）',45,84,1,62),c('skin','Surface','表面',0,1,1,0,[['Paper map','紙の地図'],['Solar cells','太陽電池']])]),
L('or-rigid-vertex','3. One vertex, one degree of freedom','3. 1 つの頂点、1 つの自由度',
 r"""Replace the paper by four aluminum plates and the creases by hinges. Nothing can bend now. Fold one hinge, and the other three move at once to angles they cannot choose. The corner has become a machine: turn one shaft and three others follow.

Try: Drag the gold knob, then bring the plates back to flat and drag the point on the graph onto the other curve.

Count the freedom. Four fold angles are at play, and closing the ring of plates round the point costs three conditions, one for each axis of rotation in space. Four minus three is one. On a small sphere round the vertex the plates draw a four-bar linkage made of arcs.

When the corner satisfies the angle condition the solution is wonderfully simple. Opposite creases always fold by the same amount. In one pair the two folds have the same sense and in the other opposite senses. And the tangents of the half angles stay in a fixed ratio \(k\) all the way from flat to flat, like gears with \(\tan(\rho/2)\) in place of the angle.

There are two such motions, and they meet only at the flat state. There, and nowhere else, the corner can change its mind. This is why folding machines and unfolding antennas need a nudge at the start: a flat sheet does not know which way to go.""",
 r"""紙を 4 枚のアルミ板に、折り目をちょうつがいに置き換えます。もう何も曲がりません。1 つのちょうつがいを折ると、残りの 3 つは、自分では選べない角度へ同時に動きます。頂点は機械になりました。1 本の軸を回すと、3 本がついて回ります。

試す：金色のつまみをドラッグし、次に板を平らに戻して、グラフの点をもう 1 つの曲線へドラッグしてください。

自由度を数えます。折り角は 4 つあり、板の輪が点のまわりで閉じるための条件は、空間の回転軸ごとに 1 つずつ、合わせて 3 つです。4 引く 3 は 1 です。頂点を中心とする小さな球面の上では、4 枚の板は円弧でできた四節リンクを描きます。

頂点が角の条件を満たすとき、解は驚くほど簡単です。向かい合う折り目は、いつも同じ大きさだけ折れます。一方の組では同じ向きに、もう一方の組では逆向きに折れます。そして半角の正接は、平らな状態から平らな状態まで、一定の比 \(k\) を保ちます。角の代わりに \(\tan(\rho/2)\) を使った歯車のようなものです。

このような動きは 2 つあり、出会うのは平らな状態だけです。頂点が動き方を変えられるのは、そこだけです。折り機や展開アンテナが最初にひと押しを必要とするのはこのためです。平らなシートは、どちらへ動けばよいかを知りません。""",
 [('Folds minus conditions','折り角の数－条件の数',r"4-3=1"),
  ('First motion','1 つ目の動き',r"\begin{aligned}&\rho_2=\rho_4,\ \rho_1=-\rho_3\\&\frac{\tan(\rho_1/2)}{\tan(\rho_2/2)}=\frac{\sin\frac{\alpha-\beta}{2}}{\sin\frac{\alpha+\beta}{2}}\end{aligned}"),
  ('Second motion','2 つ目の動き',r"\begin{aligned}&\rho_1=\rho_3,\ \rho_2=-\rho_4\\&\frac{\tan(\rho_2/2)}{\tan(\rho_1/2)}=-\frac{\cos\frac{\alpha+\beta}{2}}{\cos\frac{\alpha-\beta}{2}}\end{aligned}")],
 r"For \(\alpha=60^\circ\), \(\beta=75^\circ\) the second motion has \(k=\cos67.5^\circ/\cos7.5^\circ=0.386\). Fold creases 1 and 3 by \(90^\circ\): \(\tan45^\circ=1\), so creases 2 and 4 stand at \(2\arctan0.386=42.2^\circ\). At \(150^\circ\) they have reached \(110.5^\circ\), and both pairs arrive at \(180^\circ\) together.",
 r"\(\alpha=60^\circ\)、\(\beta=75^\circ\) のとき、2 つ目の動きの比は \(k=\cos67.5^\circ/\cos7.5^\circ=0.386\) です。折り目 1 と 3 を \(90^\circ\) 折ると \(\tan45^\circ=1\) なので、折り目 2 と 4 は \(2\arctan0.386=42.2^\circ\) になります。\(150^\circ\) では \(110.5^\circ\) に達し、両方の組が同時に \(180^\circ\) に着きます。",
 r"The formulas hold for corners that satisfy the angle condition. Other corners with four creases also have one degree of freedom, but their folds are linked by a more complicated equation and they jam before they are flat. Real plates have thickness, so this model stops at \(150^\circ\); the hinge axes run through the middle of the plates.",
 r"この式は、角の条件を満たす頂点で成り立ちます。4 本の折り目をもつほかの頂点も自由度は 1 ですが、折り角はもっと複雑な式で結ばれ、平らになる前に動けなくなります。本物の板には厚みがあるので、この模型は \(150^\circ\) で止まります。ちょうつがいの軸は板の厚みの中央を通っています。",
 'How many degrees of freedom does a rigid vertex with six creases have, and what does that mean in practice?','6 本の折り目をもつかたい頂点の自由度はいくつで、実際には何を意味しますか？',
 r"In general \(6-3=3\). Three folds can be set independently, so the corner is floppy: it needs three controls, or extra constraints from its neighbors, to fold in a predictable way.",
 r"一般に \(6-3=3\) です。3 つの折り角を独立に決められるので、頂点は定まりません。予定どおりに折るには、3 つの操作か、まわりの頂点からの追加の拘束が必要です。",
 [p('drive','Fold of the fast pair (°)','速い組の折り角（°）',-150,150,2.5,75),p('a',r'Sector \(\alpha\) (°)',r'角 \(\alpha\)（°）',50,85,1,60),p('b',r'Sector \(\beta\) (°)',r'角 \(\beta\)（°）',50,85,1,75),c('mode','Motion','動き方',0,1,1,1,[['First','1 つ目'],['Second','2 つ目']])])])
